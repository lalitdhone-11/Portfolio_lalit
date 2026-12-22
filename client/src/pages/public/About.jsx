import { usePageContent } from '../../hooks/usePageContent';
import { useSeo } from '../../hooks/useSeo';
import { Card } from '../../components/ui/Card';
import { Icon } from '../../components/ui/Icon';
import { Skeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { Button } from '../../components/ui/Button';
import { isSafeUrl, getSafeHref } from '../../utils/url';

export function About() {
  const { page, loading, error, refetch } = usePageContent('about');

  useSeo({
    title: page?.seo?.metaTitle || page?.title,
    description: page?.seo?.metaDescription,
    ogImage: page?.seo?.ogImage,
  });

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-16 space-y-10" aria-busy="true" aria-label="Loading about page">
        <Skeleton className="h-12 w-2/3" />
        <Skeleton className="h-24 w-full" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="h-44 w-full rounded-md" />
          <Skeleton className="h-44 w-full rounded-md" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20">
        <EmptyState
          icon="cloud_off"
          title="Unable to load About page"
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
          icon="person"
          title="No About content published yet"
          description="Publish sections from the Admin CMS to display them here."
        />
      </div>
    );
  }

  const renderSection = (section) => {
    const content = section.content || {};

    switch (section.sectionType) {
      case 'aboutIntro':
        return (
          <section
            key={section.sectionKey}
            className="border-b border-outline-variant/60 bg-surface-container-lowest/40"
          >
            <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className={content.profileImage ? 'lg:col-span-7 space-y-5' : 'lg:col-span-9 space-y-5'}>
                {content.eyebrow && (
                  <p className="font-mono text-label-sm uppercase tracking-wider text-primary">
                    {content.eyebrow}
                  </p>
                )}
                <h1 className="font-display text-display-lg-mobile md:text-display-md text-on-surface text-balance">
                  {content.heading}
                </h1>
                {content.bio && (
                  <p className="text-body-lg text-on-surface-variant max-w-2xl text-pretty">
                    {content.bio}
                  </p>
                )}
              </div>
              {content.profileImage && (
                <div className="lg:col-span-5">
                  <div className="rounded-lg border border-outline-variant bg-surface-container-lowest overflow-hidden">
                    <img
                      src={content.profileImage}
                      alt={content.profileImageAlt || content.heading}
                      width={640}
                      height={480}
                      className="w-full aspect-[4/3] object-cover"
                    />
                  </div>
                </div>
              )}
            </div>
          </section>
        );

      case 'timeline':
        if (!content.items?.length) return null;
        return (
          <section key={section.sectionKey} className="max-w-7xl mx-auto px-6 py-12">
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface mb-8">
              {content.heading}
            </h2>
            <div className="space-y-4">
              {content.items.map((item) => (
                <Card
                  key={`${item.title}-${item.period}`}
                  variant="default"
                  className="grid grid-cols-1 md:grid-cols-12 gap-4"
                >
                  <div className="md:col-span-3">
                    <span className="font-mono text-label-sm text-primary">{item.period}</span>
                  </div>
                  <div className="md:col-span-9 space-y-1.5">
                    <h3 className="font-title text-title-lg text-on-surface">{item.title}</h3>
                    {item.organization && (
                      <p className="font-label text-label-lg text-on-surface-variant">
                        {item.organization}
                      </p>
                    )}
                    {item.description && (
                      <p className="text-body-sm text-on-surface-variant pt-1 text-pretty">
                        {item.description}
                      </p>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          </section>
        );

      case 'listBlock':
      case 'educationList':
      case 'achievementsList':
        if (!content.items?.length) return null;
        return (
          <section key={section.sectionKey} className="max-w-7xl mx-auto px-6 py-10">
            <h2 className="font-headline text-headline-md text-on-surface mb-6">
              {content.heading}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {content.items.map((item) => (
                <Card key={`${item.title}-${item.subtitle || ''}`} variant="default">
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="font-title text-title-md text-on-surface">{item.title}</h3>
                    {item.subtitle && (
                      <span className="font-mono text-label-sm text-primary shrink-0">
                        {item.subtitle}
                      </span>
                    )}
                  </div>
                  {item.description && (
                    /^https?:\/\//i.test(item.description.trim()) && isSafeUrl(item.description) ? (
                      <a
                        href={getSafeHref(item.description)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-1.5 font-label text-label-md text-primary hover:underline"
                      >
                        <span>
                          {section.sectionKey === 'about-certifications'
                            ? 'View Certificate'
                            : 'View Profile'}
                        </span>
                        <Icon name="open_in_new" size={16} />
                      </a>
                    ) : (
                      <p className="mt-2.5 text-body-sm text-on-surface-variant">
                        {item.description}
                      </p>
                    )
                  )}
                </Card>
              ))}
            </div>
          </section>
        );

      case 'dualInfo':
        return (
          <section key={section.sectionKey} className="max-w-7xl mx-auto px-6 py-12">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <Card variant="elevated">
                <h2 className="font-headline text-headline-md text-on-surface mb-4">
                  {content.leftHeading}
                </h2>
                <p className="text-body-md text-on-surface-variant text-pretty">
                  {content.leftBody}
                </p>
              </Card>
              <Card variant="elevated">
                <h2 className="font-headline text-headline-md text-on-surface mb-4">
                  {content.rightHeading}
                </h2>
                {content.rightItems?.length > 0 && (
                  <ul className="space-y-3">
                    {content.rightItems.map((interest) => (
                      <li
                        key={interest}
                        className="flex items-center gap-3 text-body-md text-on-surface-variant"
                      >
                        <Icon name="check_circle" size={18} className="text-success" />
                        <span>{interest}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </div>
          </section>
        );

      case 'textBlock':
        return (
          <section key={section.sectionKey} className="max-w-7xl mx-auto px-6 py-10">
            <Card variant="default" className="space-y-3">
              {content.eyebrow && (
                <p className="font-mono text-label-sm uppercase tracking-wider text-primary">
                  {content.eyebrow}
                </p>
              )}
              <h2 className="font-headline text-headline-md text-on-surface">{content.heading}</h2>
              <p className="text-body-md text-on-surface-variant text-pretty">{content.body}</p>
            </Card>
          </section>
        );

      default:
        return null;
    }
  };

  return <div className="pb-12">{sections.map(renderSection)}</div>;
}
