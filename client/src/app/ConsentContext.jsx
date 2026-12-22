import { createContext, useContext, useState, useCallback, useRef } from 'react';
import {
  sendConsentDecision,
  ensureAnalyticsSession,
  recordAnalyticsPageView,
  withdrawAnalyticsConsent,
} from '../services/analyticsApi';

const CONSENT_KEY = 'portfolio_analytics_consent';
const VISITOR_KEY = 'portfolio_analytics_visitor_id';
const SESSION_KEY = 'portfolio_analytics_session_id';

const ConsentContext = createContext(null);

function readStoredConsent() {
  try {
    const val = localStorage.getItem(CONSENT_KEY);
    if (['accepted', 'rejected', 'withdrawn'].includes(val)) return val;
  } catch {
    // ignore storage errors
  }
  return 'unknown';
}

function getOrCreateVisitorId() {
  try {
    let id = localStorage.getItem(VISITOR_KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(VISITOR_KEY, id);
    }
    return id;
  } catch {
    return null;
  }
}

function getOrCreateSessionId() {
  try {
    let id = sessionStorage.getItem(SESSION_KEY);
    if (!id) {
      id = crypto.randomUUID();
      sessionStorage.setItem(SESSION_KEY, id);
    }
    return id;
  } catch {
    return null;
  }
}

function clearIdentifiers() {
  try {
    localStorage.removeItem(VISITOR_KEY);
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore storage errors
  }
}

export function ConsentProvider({ children }) {
  const [consentState, setConsentState] = useState(readStoredConsent);
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const lastTrackedRef = useRef({ path: '', timestamp: 0 });
  const sessionInitializedRef = useRef(false);

  const acceptConsent = useCallback(async () => {
    const visitorId = getOrCreateVisitorId();
    const sessionId = getOrCreateSessionId();
    if (!visitorId || !sessionId) return;

    try {
      localStorage.setItem(CONSENT_KEY, 'accepted');
    } catch {
      // ignore
    }
    setConsentState('accepted');
    setPreferencesOpen(false);
    sessionInitializedRef.current = false;

    try {
      await sendConsentDecision({ status: 'accepted', visitorId });
      await ensureAnalyticsSession({ visitorId, sessionId });
      sessionInitializedRef.current = true;
    } catch {
      // fail silently; never degrade public portfolio UX
    }
  }, []);

  const rejectConsent = useCallback(async () => {
    clearIdentifiers();
    sessionInitializedRef.current = false;
    try {
      localStorage.setItem(CONSENT_KEY, 'rejected');
    } catch {
      // ignore
    }
    setConsentState('rejected');
    setPreferencesOpen(false);

    try {
      await sendConsentDecision({ status: 'rejected' });
    } catch {
      // fail silently
    }
  }, []);

  const withdrawConsent = useCallback(async () => {
    let existingVisitorId = null;
    try {
      existingVisitorId = localStorage.getItem(VISITOR_KEY);
    } catch {
      // ignore
    }

    clearIdentifiers();
    sessionInitializedRef.current = false;
    lastTrackedRef.current = { path: '', timestamp: 0 };

    try {
      localStorage.setItem(CONSENT_KEY, 'withdrawn');
    } catch {
      // ignore
    }
    setConsentState('withdrawn');
    setPreferencesOpen(false);

    if (existingVisitorId) {
      try {
        await withdrawAnalyticsConsent(existingVisitorId);
      } catch {
        // fail silently
      }
    }
  }, []);

  const trackPublicPageView = useCallback(
    async (pathname, title) => {
      if (consentState !== 'accepted') return;
      if (!pathname || pathname.startsWith('/admin') || pathname.startsWith('/api')) return;

      const now = Date.now();
      // Guard against React StrictMode duplicate double-invocation
      if (
        lastTrackedRef.current.path === pathname &&
        now - lastTrackedRef.current.timestamp < 2000
      ) {
        return;
      }
      lastTrackedRef.current = { path: pathname, timestamp: now };

      const visitorId = getOrCreateVisitorId();
      const sessionId = getOrCreateSessionId();
      if (!visitorId || !sessionId) return;

      try {
        if (!sessionInitializedRef.current) {
          await ensureAnalyticsSession({ visitorId, sessionId });
          sessionInitializedRef.current = true;
        }
        await recordAnalyticsPageView({
          visitorId,
          sessionId,
          pagePath: pathname,
          pageTitle: title || document.title || '',
          referrer: document.referrer || '',
        });
      } catch {
        // fail silently
      }
    },
    [consentState]
  );

  return (
    <ConsentContext.Provider
      value={{
        consentState,
        preferencesOpen,
        openPreferences: () => setPreferencesOpen(true),
        closePreferences: () => setPreferencesOpen(false),
        acceptConsent,
        rejectConsent,
        withdrawConsent,
        trackPublicPageView,
      }}
    >
      {children}
    </ConsentContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useConsent() {
  const ctx = useContext(ConsentContext);
  if (!ctx) throw new Error('useConsent must be used inside ConsentProvider');
  return ctx;
}
