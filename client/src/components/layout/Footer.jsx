import { Link } from 'react-router-dom';
import { usePublicSiteSettings } from '../../app/SiteSettingsContext';
import { useConsent } from '../../app/ConsentContext';
import { getSafeHref } from '../../utils/url';

/**
 * Public footer.
 * Note: Intentionally excludes any link to Admin routes per PRD §4.2.
 */
export function Footer() {
  const { settings } = usePublicSiteSettings();
  const { openPreferences } = useConsent();
  const navItems = settings.navItems || [];
  const socialLinks = settings.socialLinks || [];

  return (
    <footer className="border-t border-outline-variant bg-surface-container-lowest">
      <div className="max-w-7xl mx-auto px-6 py-10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <span className="w-7 h-7 rounded bg-surface-container-high border border-outline-variant text-primary flex items-center justify-center font-mono text-label-sm">
            {settings.initials || 'SE'}
          </span>
          <p className="font-body text-body-sm text-on-surface-variant">
            {settings.footer?.copyright || `© ${new Date().getFullYear()} ${settings.developerName}.`}
          </p>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center justify-center gap-6">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={getSafeHref(item.to, '/')}
              className="font-label text-label-md text-on-surface-variant hover:text-on-surface transition-colors duration-state-change"
            >
              {item.label}
            </Link>
          ))}
          <button
            type="button"
            onClick={openPreferences}
            className="font-label text-label-md text-on-surface-variant hover:text-primary transition-colors duration-state-change"
          >
            Privacy Preferences
          </button>
        </nav>

        <div className="flex items-center gap-5">
          {socialLinks.map((social) => (
            <a
              key={social.label}
              href={getSafeHref(social.url)}
              target={social.url?.startsWith('http') ? '_blank' : undefined}
              rel={social.url?.startsWith('http') ? 'noopener noreferrer' : undefined}
              className="font-mono text-label-sm text-on-surface-variant hover:text-primary transition-colors duration-state-change"
            >
              {social.label}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
