import { Link } from 'react-router-dom';
import { Card } from '../ui/Card';
import { Icon } from '../ui/Icon';
import { getSafeHref } from '../../utils/url';

export function AboutPreviewSection({ content }) {
  if (!content) return null;

  return (
    <section className="max-w-7xl mx-auto px-6 py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 space-y-4">
          {content.eyebrow && (
            <p className="font-mono text-label-sm uppercase tracking-wider text-primary">
              {content.eyebrow}
            </p>
          )}
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
            {content.heading}
          </h2>
          <p className="text-body-md text-on-surface-variant text-pretty">{content.body}</p>
          {content.ctaLabel && (
            <div className="pt-2">
              <Link
                to={getSafeHref(content.ctaUrl, '/about')}
                className="inline-flex items-center gap-1.5 font-label text-label-lg text-primary hover:underline"
              >
                <span>{content.ctaLabel}</span>
                <Icon name="arrow_forward" size={18} />
              </Link>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 grid grid-cols-1 gap-4">
          {content.highlights?.map((item, idx) => (
            <Card key={item.title} variant="default" padding="p-5" className="flex gap-4 items-start">
              <span className="font-mono text-label-sm text-primary bg-secondary-container/40 border border-primary/20 rounded px-2 py-1 shrink-0">
                0{idx + 1}
              </span>
              <div>
                <h3 className="font-title text-title-md text-on-surface">{item.title}</h3>
                <p className="mt-1 text-body-sm text-on-surface-variant">{item.description}</p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
