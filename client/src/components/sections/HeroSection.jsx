import { Link } from 'react-router-dom';
import { Badge } from '../ui/Badge';
import { Icon } from '../ui/Icon';
import { getSafeHref } from '../../utils/url';

export function HeroSection({ content, availability, resumeUrl }) {
  if (!content) return null;

  const secondaryUrl = content.secondaryCta?.url || '';
  const isInternalSecondary = secondaryUrl.startsWith('/');

  return (
    <section className="relative overflow-hidden border-b border-outline-variant/60">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(77,142,255,0.12),transparent_55%)]"
        aria-hidden="true"
      />
      <div className="relative max-w-7xl mx-auto px-6 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className={content.profileImage ? 'lg:col-span-7 space-y-6' : 'lg:col-span-9 space-y-6'}>
          {availability?.label && (
            <Badge tone={availability.active ? 'success' : 'neutral'} dot>
              {availability.label}
            </Badge>
          )}

          {content.eyebrow && (
            <p className="font-mono text-label-sm uppercase tracking-wider text-primary">
              {content.eyebrow}
            </p>
          )}

          <h1 className="font-display text-display-lg-mobile md:text-display-md lg:text-display-lg text-on-surface text-balance">
            {content.heading}
          </h1>

          {content.subheading && (
            <p className="font-body text-body-lg text-on-surface-variant max-w-2xl text-pretty">
              {content.subheading}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-4 pt-2">
            {content.primaryCta?.label && (
              <Link
                to={getSafeHref(content.primaryCta.url, '/projects')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-primary-container text-on-primary-container font-label text-label-lg font-medium hover:bg-primary transition-colors duration-state-change"
              >
                <span>{content.primaryCta.label}</span>
                <Icon name="arrow_forward" size={18} />
              </Link>
            )}
            {content.secondaryCta?.label &&
              (isInternalSecondary ? (
                <Link
                  to={getSafeHref(secondaryUrl, '/contact')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-surface-container-low border border-outline-variant text-on-surface font-label text-label-lg hover:bg-surface-container hover:border-outline transition-colors duration-state-change"
                >
                  <span>{content.secondaryCta.label}</span>
                </Link>
              ) : (
                <a
                  href={getSafeHref(secondaryUrl)}
                  target={secondaryUrl.startsWith('http') ? '_blank' : undefined}
                  rel={secondaryUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-surface-container-low border border-outline-variant text-on-surface font-label text-label-lg hover:bg-surface-container hover:border-outline transition-colors duration-state-change"
                >
                  <span>{content.secondaryCta.label}</span>
                </a>
              ))}
            {resumeUrl && (
              <a
                href={getSafeHref(resumeUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-transparent border border-outline-variant text-primary font-label text-label-lg hover:border-primary hover:bg-secondary-container/20 transition-colors duration-state-change"
              >
                <Icon name="download" size={18} />
                <span>Download Resume</span>
              </a>
            )}
          </div>

          {content.metrics?.length > 0 && (
            <dl className="pt-6 grid grid-cols-2 sm:grid-cols-3 gap-6 border-t border-outline-variant/60">
              {content.metrics.map((metric) => (
                <div key={metric.label}>
                  <dt className="font-mono text-label-sm text-outline">{metric.label}</dt>
                  <dd className="mt-1 font-title text-title-md text-on-surface">{metric.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        {content.profileImage && (
          <div className="lg:col-span-5">
            <div className="rounded-lg border border-outline-variant bg-surface-container-lowest overflow-hidden">
              <div className="flex items-center gap-1.5 px-4 py-2.5 border-b border-outline-variant bg-surface-container-low">
                <span className="w-2.5 h-2.5 rounded-full bg-outline-variant" aria-hidden="true" />
                <span className="w-2.5 h-2.5 rounded-full bg-outline-variant" aria-hidden="true" />
                <span className="w-2.5 h-2.5 rounded-full bg-outline-variant" aria-hidden="true" />
                <span className="ml-2 font-mono text-[11px] text-outline">portfolio://overview</span>
              </div>
              <img
                src={content.profileImage}
                alt={content.profileImageAlt || 'Developer profile'}
                width={640}
                height={640}
                className="w-full aspect-square object-cover object-top"
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
