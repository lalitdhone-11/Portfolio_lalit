import { Link } from 'react-router-dom';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Icon } from '../ui/Icon';
import { getSafeHref } from '../../utils/url';

export function ProjectCard({ project }) {
  const isCompleted = project.status === 'Completed';

  return (
    <Card
      variant="interactive"
      padding="p-0"
      className="flex flex-col overflow-hidden h-full group"
    >
      <Link to={`/projects/${project.slug}`} className="block overflow-hidden bg-surface-container-lowest">
        {project.thumbnail ? (
          <img
            src={project.thumbnail}
            alt={project.title}
            width={640}
            height={400}
            loading="lazy"
            className="w-full aspect-[16/10] object-cover transition-transform duration-surface-enter group-hover:scale-[1.02]"
          />
        ) : (
          <div className="w-full aspect-[16/10] flex flex-col items-center justify-center gap-2 bg-surface-container-lowest border-b border-outline-variant/60 text-outline">
            <Icon name="code" size={28} className="text-primary/70" />
            <span className="font-mono text-[11px]">{project.category}</span>
          </div>
        )}
      </Link>

      <div className="p-6 flex flex-col flex-1">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <Badge tone="primary">{project.category}</Badge>
          <Badge tone={isCompleted ? 'success' : 'warning'} dot>
            {project.status}
          </Badge>
          {project.featured && <Badge tone="neutral">Featured</Badge>}
        </div>

        <Link to={`/projects/${project.slug}`} className="group/title">
          <h3 className="font-headline text-headline-sm text-on-surface group-hover/title:text-primary transition-colors duration-state-change">
            {project.title}
          </h3>
        </Link>

        <p className="mt-2.5 text-body-sm text-on-surface-variant flex-1 text-pretty">
          {project.summary}
        </p>

        {project.technologies?.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {project.technologies.slice(0, 4).map((tech) => (
              <span
                key={tech}
                className="px-2 py-0.5 rounded bg-surface-container-lowest border border-outline-variant font-mono text-[11px] text-on-surface-variant"
              >
                {tech}
              </span>
            ))}
          </div>
        )}

        <div className="mt-5 pt-4 border-t border-outline-variant/60 flex items-center justify-between gap-3">
          <Link
            to={`/projects/${project.slug}`}
            className="inline-flex items-center gap-1.5 font-label text-label-md text-primary hover:underline"
          >
            <span>Case study</span>
            <Icon name="arrow_forward" size={16} />
          </Link>

          <div className="flex items-center gap-3">
            {project.githubUrl && (
              <a
                href={getSafeHref(project.githubUrl)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} GitHub repository`}
                className="text-on-surface-variant hover:text-primary transition-colors"
              >
                <Icon name="code" size={18} />
              </a>
            )}
            {project.liveDemoUrl && (
              <a
                href={getSafeHref(project.liveDemoUrl)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} live demo`}
                className="text-on-surface-variant hover:text-primary transition-colors"
              >
                <Icon name="open_in_new" size={18} />
              </a>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
