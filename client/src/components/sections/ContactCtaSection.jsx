import { Link } from 'react-router-dom';
import { Icon } from '../ui/Icon';
import { getSafeHref } from '../../utils/url';

export function ContactCtaSection({ content }) {
  if (!content) return null;

  return (
    <section className="max-w-7xl mx-auto px-6 py-16">
      <div className="rounded-lg border border-outline-variant bg-surface-container-low p-8 md:p-12 flex flex-col md:flex-row md:items-center justify-between gap-8 relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(77,142,255,0.10),transparent_60%)]"
          aria-hidden="true"
        />
        <div className="relative max-w-2xl space-y-3">
          <h2 className="font-display text-display-md-mobile md:text-display-md text-on-surface text-balance">
            {content.heading}
          </h2>
          {content.subheading && (
            <p className="text-body-md text-on-surface-variant text-pretty">{content.subheading}</p>
          )}
        </div>
        {content.ctaLabel && (
          <div className="relative shrink-0">
            <Link
              to={getSafeHref(content.ctaUrl, '/contact')}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-primary-container text-on-primary-container font-label text-label-lg font-medium hover:bg-primary transition-colors duration-state-change"
            >
              <Icon name="mail" size={18} />
              <span>{content.ctaLabel}</span>
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
