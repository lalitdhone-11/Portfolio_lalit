import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { usePublicSiteSettings } from '../../app/SiteSettingsContext';
import { getSafeHref } from '../../utils/url';
import { Icon } from '../ui/Icon';
import { cn } from '../../utils/cn';

export function Navbar() {
  const { settings } = usePublicSiteSettings();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const navItems = settings.navItems || [];
  const hasResume = Boolean(settings.resumeUrl);

  return (
    <header className="sticky top-0 z-40 border-b border-outline-variant/80 bg-surface-container-lowest/95 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
        <Link
          to="/"
          className="inline-flex items-center gap-3 text-on-surface hover:text-primary transition-colors duration-state-change"
        >
          {settings.logoUrl ? (
            <img
              src={settings.logoUrl}
              alt={settings.siteName}
              className="w-8 h-8 rounded object-cover border border-outline-variant"
            />
          ) : (
            <span className="w-8 h-8 rounded bg-surface-container-high border border-outline-variant flex items-center justify-center font-mono text-label-sm text-primary">
              {settings.initials || 'SE'}
            </span>
          )}
          <span className="font-headline text-title-md font-semibold tracking-tight">
            {settings.developerName}
          </span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={getSafeHref(item.to, '/')}
              end={item.to === '/'}
              className={({ isActive }) =>
                cn(
                  'px-3.5 py-2 rounded font-label text-label-lg transition-colors duration-state-change',
                  isActive
                    ? 'text-primary bg-secondary-container/40'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low'
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {hasResume && (
            <a
              href={getSafeHref(settings.resumeUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-lg hover:border-outline hover:bg-surface-container-highest transition-colors duration-state-change"
            >
              <Icon name="download" size={18} />
              <span>Resume</span>
            </a>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="public-mobile-menu"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded border border-outline-variant bg-surface-container-low text-on-surface hover:border-outline"
        >
          <Icon name={mobileOpen ? 'close' : 'menu'} size={22} />
        </button>
      </div>

      {mobileOpen && (
        <div
          id="public-mobile-menu"
          className="md:hidden border-t border-outline-variant bg-surface-container-low"
        >
          <nav aria-label="Mobile navigation" className="max-w-7xl mx-auto px-6 py-4 flex flex-col gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={getSafeHref(item.to, '/')}
                end={item.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'px-3.5 py-2.5 rounded font-label text-label-lg transition-colors duration-state-change',
                    isActive
                      ? 'text-primary bg-secondary-container/40'
                      : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
            {hasResume && (
              <a
                href={getSafeHref(settings.resumeUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-primary-container text-on-primary-container font-label text-label-lg"
              >
                <Icon name="download" size={18} />
                <span>Download Resume</span>
              </a>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
