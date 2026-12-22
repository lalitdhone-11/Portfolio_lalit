/**
 * Registered CMS section types mirroring server/src/validators/sectionRegistry.js.
 */
export const SECTION_TYPE_OPTIONS = [
  { type: 'hero', label: 'Hero Section' },
  { type: 'featuredProjects', label: 'Featured Projects' },
  { type: 'skillsPreview', label: 'Skills Preview' },
  { type: 'aboutPreview', label: 'About Preview' },
  { type: 'contactCta', label: 'Contact CTA' },
  { type: 'aboutIntro', label: 'About Intro' },
  { type: 'timeline', label: 'Timeline' },
  { type: 'listBlock', label: 'List Block' },
  { type: 'educationList', label: 'Education List' },
  { type: 'achievementsList', label: 'Achievements List' },
  { type: 'textBlock', label: 'Text Block' },
  { type: 'dualInfo', label: 'Dual Info Block' },
  { type: 'pageHeader', label: 'Page Header' },
];

export function createDefaultContentForType(type) {
  switch (type) {
    case 'hero':
      return {
        eyebrow: '',
        heading: 'New Hero Heading',
        subheading: '',
        primaryCta: { label: 'View Projects', url: '/projects' },
        profileImage: '',
        profileImageAlt: '',
        metrics: [],
      };
    case 'featuredProjects':
      return {
        eyebrow: 'Selected Work',
        heading: 'Featured Projects',
        subheading: '',
        ctaLabel: 'View all projects',
        ctaUrl: '/projects',
        limit: 3,
      };
    case 'skillsPreview':
      return {
        eyebrow: 'Technical Stack',
        heading: 'Core Technical Stack',
        subheading: '',
        ctaLabel: 'Explore skills',
        ctaUrl: '/skills',
      };
    case 'aboutPreview':
      return {
        eyebrow: 'About',
        heading: 'Engineering Philosophy',
        body: '',
        highlights: [],
        ctaLabel: 'Read more',
        ctaUrl: '/about',
      };
    case 'contactCta':
      return {
        heading: 'Get in touch',
        subheading: '',
        ctaLabel: 'Contact Me',
        ctaUrl: '/contact',
      };
    case 'aboutIntro':
      return {
        eyebrow: 'About',
        heading: 'About Heading',
        bio: '',
        profileImage: '',
        profileImageAlt: '',
      };
    case 'timeline':
      return {
        heading: 'Experience',
        items: [],
      };
    case 'listBlock':
    case 'educationList':
    case 'achievementsList':
      return {
        heading: type === 'educationList' ? 'Education' : type === 'achievementsList' ? 'Achievements' : 'Items',
        items: [],
      };
    case 'textBlock':
      return {
        eyebrow: '',
        heading: 'Section Heading',
        body: 'Section body content.',
      };
    case 'dualInfo':
      return {
        leftHeading: 'Objectives',
        leftBody: '',
        rightHeading: 'Interests',
        rightItems: [],
      };
    case 'pageHeader':
    default:
      return {
        eyebrow: '',
        heading: 'Page Heading',
        subheading: '',
      };
  }
}
