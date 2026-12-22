import { useState } from 'react';
import { usePageContent } from '../../hooks/usePageContent';
import { useProjects } from '../../hooks/useProjects';
import { useSeo } from '../../hooks/useSeo';
import { projectCategories } from '../../data/projects';
import { PageHeaderSection } from '../../components/sections/PageHeaderSection';
import { ProjectCard } from '../../components/sections/ProjectCard';
import { Skeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { Button } from '../../components/ui/Button';
import { cn } from '../../utils/cn';

export function Projects() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);

  const { page } = usePageContent('projects');
  const { projects, pagination, loading, error, refetch } = useProjects({
    category: activeCategory,
    page: currentPage,
    limit: 9,
  });

  useSeo({
    title: page?.seo?.metaTitle || 'Projects',
    description: page?.seo?.metaDescription,
    ogImage: page?.seo?.ogImage,
  });

  const header = page?.sections?.find((s) => s.sectionType === 'pageHeader');

  const handleCategoryChange = (category) => {
    setActiveCategory(category);
    setCurrentPage(1);
  };

  return (
    <div>
      <PageHeaderSection
        eyebrow={header?.content?.eyebrow || 'Case Studies'}
        heading={header?.content?.heading || 'Engineering Case Studies'}
        subheading={
          header?.content?.subheading ||
          'Published projects covering architecture, trade-offs, and implementations.'
        }
      />

      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Category filter bar */}
        <div
          role="group"
          aria-label="Filter projects by category"
          className="flex flex-wrap items-center gap-2 mb-10"
        >
          {projectCategories.map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => handleCategoryChange(category)}
                aria-pressed={isActive}
                className={cn(
                  'px-4 py-1.5 rounded-full border font-label text-label-md transition-colors duration-state-change',
                  isActive
                    ? 'bg-primary-container text-on-primary-container border-transparent'
                    : 'bg-surface-container-low text-on-surface-variant border-outline-variant hover:border-outline hover:text-on-surface'
                )}
              >
                {category}
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" aria-busy="true">
            <Skeleton className="h-80 w-full rounded-md" />
            <Skeleton className="h-80 w-full rounded-md" />
            <Skeleton className="h-80 w-full rounded-md" />
          </div>
        ) : error ? (
          <EmptyState
            icon="cloud_off"
            title="Unable to load projects"
            description={error.message}
            action={
              <Button variant="secondary" icon="refresh" onClick={refetch}>
                Try again
              </Button>
            }
          />
        ) : projects.length === 0 ? (
          <EmptyState
            icon="search_off"
            title={
              activeCategory === 'All'
                ? 'No published projects yet'
                : `No ${activeCategory} projects published`
            }
            description="Select another category to explore available case studies."
            action={
              activeCategory !== 'All' ? (
                <Button variant="secondary" onClick={() => handleCategoryChange('All')}>
                  Show all projects
                </Button>
              ) : null
            }
          />
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map((project) => (
                <ProjectCard key={project.slug} project={project} />
              ))}
            </div>

            {pagination.totalPages > 1 && (
              <div className="mt-12 flex items-center justify-center gap-4">
                <Button
                  variant="secondary"
                  size="sm"
                  icon="chevron_left"
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <span className="font-mono text-label-sm text-on-surface-variant tabular-nums">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <Button
                  variant="secondary"
                  size="sm"
                  iconRight="chevron_right"
                  disabled={currentPage >= pagination.totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(pagination.totalPages, p + 1))}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
