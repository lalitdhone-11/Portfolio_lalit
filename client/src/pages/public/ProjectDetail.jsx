import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useProjectDetail } from '../../hooks/useProjectDetail';
import { useSeo } from '../../hooks/useSeo';
import { NotFound } from './NotFound';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Icon } from '../../components/ui/Icon';
import { Skeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { Button } from '../../components/ui/Button';
import { getSafeHref } from '../../utils/url';

function GalleryImage({ src, alt }) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div className="w-full aspect-[16/10] flex flex-col items-center justify-center gap-2 bg-surface-container-lowest text-outline">
        <Icon name="broken_image" size={26} />
        <span className="font-mono text-[11px]">Image unavailable</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={640}
      height={400}
      loading="lazy"
      onError={() => setFailed(true)}
      className="w-full aspect-[16/10] object-cover"
    />
  );
}

export function ProjectDetail() {
  const { slug } = useParams();
  const { project, loading, notFound, error, refetch } = useProjectDetail(slug);

  useSeo({
    title: project ? `${project.title} — Case Study` : notFound ? 'Project Not Found' : undefined,
    description: project?.summary,
    ogImage: project?.thumbnail,
  });

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-6 py-16 space-y-8" aria-busy="true">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-12 w-3/4" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-80 w-full rounded-lg" />
      </div>
    );
  }

  if (notFound) {
    return <NotFound />;
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20">
        <EmptyState
          icon="cloud_off"
          title="Unable to load project details"
          description={error.message}
          action={
            <Button variant="secondary" icon="refresh" onClick={refetch}>
              Try again
            </Button>
          }
        />
      </div>
    );
  }

  const isCompleted = project.status === 'Completed';

  return (
    <article>
      <section className="border-b border-outline-variant/60 bg-surface-container-lowest/40">
        <div className="max-w-5xl mx-auto px-6 py-12 lg:py-16 space-y-6">
          <Link
            to="/projects"
            className="inline-flex items-center gap-1.5 font-label text-label-md text-on-surface-variant hover:text-primary transition-colors"
          >
            <Icon name="arrow_back" size={16} />
            <span>Back to Projects</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="primary">{project.category}</Badge>
            <Badge tone={isCompleted ? 'success' : 'warning'} dot>
              {project.status}
            </Badge>
          </div>

          <h1 className="font-display text-display-lg-mobile md:text-display-md text-on-surface">
            {project.title}
          </h1>

          <p className="text-body-lg text-on-surface-variant max-w-3xl text-pretty">
            {project.description || project.summary}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {project.githubUrl && (
              <a
                href={getSafeHref(project.githubUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-lg hover:border-outline transition-colors"
              >
                <Icon name="code" size={18} />
                <span>GitHub Repository</span>
              </a>
            )}
            {project.liveDemoUrl && (
              <a
                href={getSafeHref(project.liveDemoUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-primary-container text-on-primary-container font-label text-label-lg font-medium hover:bg-primary transition-colors"
              >
                <Icon name="open_in_new" size={18} />
                <span>Live Demo</span>
              </a>
            )}
          </div>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-6 py-12 space-y-12">
        {project.thumbnail && (
          <div className="rounded-lg border border-outline-variant overflow-hidden bg-surface-container-lowest">
            <img
              src={project.thumbnail}
              alt={project.title}
              width={1024}
              height={576}
              className="w-full max-h-[520px] object-cover"
            />
          </div>
        )}

        {(project.problemStatement || project.solution) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {project.problemStatement && (
              <Card variant="default">
                <h2 className="font-headline text-headline-sm text-on-surface mb-3">
                  Problem Statement
                </h2>
                <p className="text-body-md text-on-surface-variant text-pretty">
                  {project.problemStatement}
                </p>
              </Card>
            )}
            {project.solution && (
              <Card variant="default">
                <h2 className="font-headline text-headline-sm text-on-surface mb-3">
                  Engineered Solution
                </h2>
                <p className="text-body-md text-on-surface-variant text-pretty">
                  {project.solution}
                </p>
              </Card>
            )}
          </div>
        )}

        {project.features?.length > 0 && (
          <section>
            <h2 className="font-headline text-headline-md text-on-surface mb-5">Key Features</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {project.features.map((feature) => (
                <Card key={feature} variant="default" padding="p-4" className="flex items-start gap-3">
                  <Icon name="check_circle" size={19} className="text-success mt-0.5" />
                  <p className="text-body-sm text-on-surface-variant">{feature}</p>
                </Card>
              ))}
            </div>
          </section>
        )}

        {project.technologies?.length > 0 && (
          <section>
            <h2 className="font-headline text-headline-md text-on-surface mb-4">
              Technology Stack
            </h2>
            <div className="flex flex-wrap gap-2">
              {project.technologies.map((tech) => (
                <span
                  key={tech}
                  className="px-3.5 py-1.5 rounded bg-surface-container-low border border-outline-variant font-mono text-label-sm text-primary"
                >
                  {tech}
                </span>
              ))}
            </div>
          </section>
        )}

        {project.architecture?.summary && (
          <section>
            <h2 className="font-headline text-headline-md text-on-surface mb-4">
              System Architecture
            </h2>
            <Card variant="lowest" className="space-y-5">
              <p className="text-body-md text-on-surface-variant text-pretty">
                {project.architecture.summary}
              </p>
              {project.architecture.layers?.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {project.architecture.layers.map((layer, index) => (
                    <div
                      key={layer.name}
                      className="rounded border border-outline-variant bg-surface-container-low p-4"
                    >
                      <p className="font-mono text-[11px] text-primary">Layer 0{index + 1}</p>
                      <h3 className="mt-1 font-title text-title-md text-on-surface">{layer.name}</h3>
                      {layer.detail && (
                        <p className="mt-1 font-mono text-label-sm text-on-surface-variant">
                          {layer.detail}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </section>
        )}

        {project.challenges?.length > 0 && (
          <section>
            <h2 className="font-headline text-headline-md text-on-surface mb-5">
              Development Challenges
            </h2>
            <div className="space-y-4">
              {project.challenges.map((challenge) => (
                <Card key={challenge.title} variant="default">
                  <h3 className="font-title text-title-md text-on-surface">{challenge.title}</h3>
                  <p className="mt-2 text-body-sm text-on-surface-variant text-pretty">
                    {challenge.detail}
                  </p>
                </Card>
              ))}
            </div>
          </section>
        )}

        {project.gallery?.length > 0 && (
          <section>
            <h2 className="font-headline text-headline-md text-on-surface mb-5">
              Screenshots & Gallery
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {project.gallery.map((item) => (
                <figure
                  key={`${item.url}-${item.alt}`}
                  className="rounded-md border border-outline-variant overflow-hidden bg-surface-container-lowest"
                >
                  <GalleryImage src={item.url} alt={item.alt || project.title} />
                  {item.alt && (
                    <figcaption className="px-4 py-2.5 text-body-sm text-on-surface-variant border-t border-outline-variant/60">
                      {item.alt}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
