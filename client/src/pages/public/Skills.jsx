import { usePageContent } from '../../hooks/usePageContent';
import { useSkills } from '../../hooks/useSkills';
import { useSeo } from '../../hooks/useSeo';
import { skillCategories } from '../../data/skills';
import { PageHeaderSection } from '../../components/sections/PageHeaderSection';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Icon } from '../../components/ui/Icon';
import { Skeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { Button } from '../../components/ui/Button';

export function Skills() {
  const { page } = usePageContent('skills');
  const { skills, loading, error, refetch } = useSkills();

  useSeo({
    title: page?.seo?.metaTitle || 'Skills',
    description: page?.seo?.metaDescription,
    ogImage: page?.seo?.ogImage,
  });

  const header = page?.sections?.find((s) => s.sectionType === 'pageHeader');

  const grouped = skillCategories
    .map((category) => ({
      category,
      items: skills
        .filter((skill) => skill.category === category)
        .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0)),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <div>
      <PageHeaderSection
        eyebrow={header?.content?.eyebrow || 'Technical Stack'}
        heading={header?.content?.heading || 'Technical Capabilities & Stack'}
        subheading={
          header?.content?.subheading ||
          'Skills organized by engineering domain and practical experience.'
        }
      />

      <div className="max-w-7xl mx-auto px-6 py-16">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5" aria-busy="true">
            <Skeleton className="h-36 w-full rounded-md" />
            <Skeleton className="h-36 w-full rounded-md" />
            <Skeleton className="h-36 w-full rounded-md" />
          </div>
        ) : error ? (
          <EmptyState
            icon="cloud_off"
            title="Unable to load skills"
            description={error.message}
            action={
              <Button variant="secondary" icon="refresh" onClick={refetch}>
                Try again
              </Button>
            }
          />
        ) : grouped.length === 0 ? (
          <EmptyState
            icon="code"
            title="No skills published yet"
            description="Visible skills added in the Admin CMS will appear here."
          />
        ) : (
          <div className="space-y-12">
            {grouped.map(({ category, items }) => (
              <section key={category}>
                <div className="flex items-center justify-between gap-4 pb-4 mb-6 border-b border-outline-variant/60">
                  <h2 className="font-headline text-headline-md text-on-surface">{category}</h2>
                  <span className="font-mono text-label-sm text-outline tabular-nums">
                    {items.length} {items.length === 1 ? 'skill' : 'skills'}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {items.map((skill) => (
                    <Card
                      key={`${skill.category}-${skill.name}`}
                      variant="interactive"
                      className="flex flex-col"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="w-9 h-9 rounded bg-surface-container-lowest border border-outline-variant flex items-center justify-center text-primary">
                            <Icon name={skill.icon || 'code'} size={19} />
                          </span>
                          <h3 className="font-title text-title-md text-on-surface">{skill.name}</h3>
                        </div>
                        {skill.experienceLevel && (
                          <Badge tone="neutral">{skill.experienceLevel}</Badge>
                        )}
                      </div>
                      {skill.description && (
                        <p className="mt-3 text-body-sm text-on-surface-variant text-pretty">
                          {skill.description}
                        </p>
                      )}
                    </Card>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
