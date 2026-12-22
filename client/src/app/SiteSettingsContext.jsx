import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { fetchPublicSiteSettings } from '../services/publicApi';

const SiteSettingsContext = createContext(null);

const FALLBACK_NAV = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Skills', to: '/skills' },
  { label: 'Projects', to: '/projects' },
  { label: 'Contact', to: '/contact' },
];

export function SiteSettingsProvider({ children }) {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadSettings = useCallback(async (signal) => {
    try {
      const data = await fetchPublicSiteSettings({ signal });
      setSettings(data);
    } catch {
      setSettings(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadSettings(controller.signal);
    return () => controller.abort();
  }, [loadSettings]);

  const resolved = settings || {
    siteName: 'Portfolio',
    developerName: 'Software Engineer',
    initials: 'SE',
    navItems: FALLBACK_NAV,
    socialLinks: [],
    resumeUrl: '',
    footer: { copyright: '' },
    availability: { label: '', active: false },
  };

  return (
    <SiteSettingsContext.Provider
      value={{
        settings: resolved,
        hasRemoteSettings: Boolean(settings),
        loading,
        refreshSettings: () => loadSettings(),
      }}
    >
      {children}
    </SiteSettingsContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePublicSiteSettings() {
  const ctx = useContext(SiteSettingsContext);
  if (!ctx) throw new Error('usePublicSiteSettings must be used inside SiteSettingsProvider');
  return ctx;
}
