import { usePageContent } from '../../hooks/usePageContent';
import { useProjects } from '../../hooks/useProjects';
import { useSkills } from '../../hooks/useSkills';
import { useSeo } from '../../hooks/useSeo';
import { usePublicSiteSettings } from '../../app/SiteSettingsContext';
import { HeroSection } from '../../components/sections/HeroSection';
import { FeaturedProjectsSection } from '../../components/sections/FeaturedProjectsSection';
import { SkillsPreviewSection } from '../../components/sections/SkillsPreviewSection';
import { AboutPreviewSection } from '../../components/sections/AboutPreviewSection';
import { ContactCtaSection } from '../../components/sections/ContactCtaSection';
import { Skeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';

export function Home() {
  const { page, loading, error, refetch } = usePageContent('home');
  const { projects } = useProjects({ featured: true, limit: 6 });
  const { skills } = useSkills();
  const { settings } = usePublicSiteSettings();

  useSeo({
    title: page?.seo?.metaTitle || page?.title,
    description: page?.seo?.metaDescription,
    ogImage: page?.seo?.ogImage,
  });

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-16 space-y-12" aria-busy="true" aria-label="Loading home page">
        <div className="space-y-4 max-w-2xl">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-6 w-5/6" />
          <div className="flex gap-4 pt-2">
            <Skeleton className="h-11 w-36" />
            <Skeleton className="h-11 w-36" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-72 w-full rounded-md" />
          <Skeleton className="h-72 w-full rounded-md" />
          <Skeleton className="h-72 w-full rounded-md" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20">
        <EmptyState
          icon="cloud_off"
          title="Unable to load portfolio content"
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

  const sections = [...(page?.sections || [])].sort((a, b) => a.order - b.order);

  if (sections.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20">
        <EmptyState
          icon="layers"
          title="No published home content yet"
          description="Publish sections from the Admin CMS to display them here."
        />
      </div>
    );
  }

  const renderSection = (section) => {
    switch (section.sectionType) {
      case 'hero':
        return (
          <HeroSection
            key={section.sectionKey}
            content={{
              ...section.content,
              profileImage: section.content?.profileImage || settings.profileImageUrl || '',
            }}
            availability={settings.availability}
            resumeUrl={settings.resumeUrl}
          />
        );
      case 'featuredProjects':
        return (
          <FeaturedProjectsSection
            key={section.sectionKey}
            content={section.content}
            projects={projects}
          />
        );
      case 'skillsPreview':
        return (
          <SkillsPreviewSection
            key={section.sectionKey}
            content={section.content}
            skills={skills}
          />
        );
      case 'aboutPreview':
        return <AboutPreviewSection key={section.sectionKey} content={section.content} />;
      case 'contactCta':
        return <ContactCtaSection key={section.sectionKey} content={section.content} />;
      case 'textBlock':
        return (
          <section key={section.sectionKey} className="max-w-7xl mx-auto px-6 py-12">
            <Card variant="default" className="space-y-3">
              {section.content?.eyebrow && (
                <p className="font-mono text-label-sm uppercase tracking-wider text-primary">
                  {section.content.eyebrow}
                </p>
              )}
              {section.content?.heading && (
                <h2 className="font-headline text-headline-md text-on-surface">
                  {section.content.heading}
                </h2>
              )}
              {section.content?.body && (
                <p className="text-body-md text-on-surface-variant text-pretty">
                  {section.content.body}
                </p>
              )}
            </Card>
          </section>
        );
      default:
        return null;
    }
  };

  return <>{sections.map(renderSection)}</>;
}
