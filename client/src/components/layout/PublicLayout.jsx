import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useConsent } from '../../app/ConsentContext';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { ConsentBanner } from './ConsentBanner';

export function PublicLayout() {
  const { pathname } = useLocation();
  const { consentState, trackPublicPageView } = useConsent();

  useEffect(() => {
    if (consentState === 'accepted') {
      trackPublicPageView(pathname, document.title);
    }
  }, [pathname, consentState, trackPublicPageView]);

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-background">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded focus:bg-primary-container focus:text-on-primary-container"
      >
        Skip to main content
      </a>
      <Navbar />
      <main id="main-content" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <ConsentBanner />
    </div>
  );
}
