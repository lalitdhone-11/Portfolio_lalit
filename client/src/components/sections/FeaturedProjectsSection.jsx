import { Link } from 'react-router-dom';
import { ProjectCard } from './ProjectCard';
import { Icon } from '../ui/Icon';
import { getSafeHref } from '../../utils/url';

export function FeaturedProjectsSection({ content, projects = [] }) {
  if (!content) return null;
  const featured = projects.slice(0, content.limit || 3);

  if (featured.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-6 py-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <div className="max-w-2xl">
          {content.eyebrow && (
            <p className="font-mono text-label-sm uppercase tracking-wider text-primary mb-2">
              {content.eyebrow}
            </p>
          )}
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
            {content.heading}
          </h2>
          {content.subheading && (
            <p className="mt-2 text-body-md text-on-surface-variant">{content.subheading}</p>
          )}
        </div>
        {content.ctaLabel && (
          <Link
            to={getSafeHref(content.ctaUrl, '/projects')}
            className="inline-flex items-center gap-1.5 font-label text-label-lg text-primary hover:underline shrink-0"
          >
            <span>{content.ctaLabel}</span>
            <Icon name="arrow_forward" size={18} />
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {featured.map((project) => (
          <ProjectCard key={project.slug} project={project} />
        ))}
      </div>
    </section>
  );
}
