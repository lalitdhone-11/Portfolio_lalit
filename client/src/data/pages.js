import heroImg from '../assets/images/image_1.png';

/**
 * CMS-ready structured page content mirroring the future MongoDB `pages` collection.
 * Each page holds `sections` with strict `sectionType` identifiers and no raw HTML.
 */
export const initialPages = {
  home: {
    pageKey: 'home',
    title: 'Home Page',
    slug: '/',
    status: 'published',
    version: 4,
    updatedAt: '2026-12-18 14:22',
    seo: {
      metaTitle: 'Alex Rivera — Software Engineer',
      metaDescription:
        'Full-stack software engineer focused on resilient distributed systems, APIs, and crisp developer tooling.',
    },
    sections: [
      {
        sectionKey: 'home-hero',
        sectionType: 'hero',
        label: 'Hero Section',
        order: 1,
        isVisible: true,
        content: {
          eyebrow: 'Software Engineer • Distributed Systems',
          heading: 'Building resilient distributed systems and developer tools.',
          subheading:
            'I design fault-tolerant backends, clean React interfaces, and maintainable full-stack architectures engineered to stay fast under real-world load.',
          primaryCta: { label: 'View Projects', url: '/projects' },
          secondaryCta: { label: 'Download Resume', url: '#resume-placeholder' },
          profileImage: heroImg,
          profileImageAlt: 'Developer workspace and profile showcase',
          metrics: [
            { label: 'Focus', value: 'Backend & Full Stack' },
            { label: 'Architecture', value: 'API & CMS Systems' },
            { label: 'Location', value: 'San Francisco / Remote' },
          ],
        },
      },
      {
        sectionKey: 'home-featured-projects',
        sectionType: 'featuredProjects',
        label: 'Featured Engineering Work',
        order: 2,
        isVisible: true,
        content: {
          eyebrow: 'Selected Case Studies',
          heading: 'Featured Engineering Work',
          subheading: 'Production-focused projects highlighting architecture decisions, trade-offs, and measurable outcomes.',
          ctaLabel: 'View all projects',
          ctaUrl: '/projects',
          limit: 3,
        },
      },
      {
        sectionKey: 'home-skills-preview',
        sectionType: 'skillsPreview',
        label: 'Core Technical Stack',
        order: 3,
        isVisible: true,
        content: {
          eyebrow: 'Technical Capabilities',
          heading: 'Core Technical Stack',
          subheading: 'Technologies applied across real engineering projects—grouped by layer, not inflated percentages.',
          ctaLabel: 'Explore all skills',
          ctaUrl: '/skills',
        },
      },
      {
        sectionKey: 'home-about-preview',
        sectionType: 'aboutPreview',
        label: 'Engineering Philosophy',
        order: 4,
        isVisible: true,
        content: {
          eyebrow: 'About Me',
          heading: 'Engineering Philosophy',
          body: 'Good software balances clarity today with adaptability tomorrow. I favor boring, well-understood primitives, explicit validation at boundaries, observable failure modes, and interfaces that respect the user’s time.',
          highlights: [
            { title: 'Clarity over cleverness', description: 'Readable abstractions and documented trade-offs outperform opaque hacks.' },
            { title: 'End-to-end ownership', description: 'From database schema and API contracts to responsive UI polish and monitoring.' },
            { title: 'Security by default', description: 'Server-side validation, least-privilege access, and privacy-respecting telemetry.' },
          ],
          ctaLabel: 'Read full background',
          ctaUrl: '/about',
        },
      },
      {
        sectionKey: 'home-contact-cta',
        sectionType: 'contactCta',
        label: 'Contact CTA',
        order: 5,
        isVisible: true,
        content: {
          heading: "Let's build something reliable together.",
          subheading:
            'Open to software engineering roles, technical collaboration, and architecture reviews. Typically responds within 24 hours.',
          ctaLabel: 'Get in Touch',
          ctaUrl: '/contact',
        },
      },
    ],
  },
  about: {
    pageKey: 'about',
    title: 'About Page',
    slug: '/about',
    status: 'published',
    version: 3,
    updatedAt: '2026-12-12 09:40',
    seo: {
      metaTitle: 'About — Alex Rivera',
      metaDescription: 'Professional background, education, engineering journey, and achievements.',
    },
    sections: [
      {
        sectionKey: 'about-intro',
        sectionType: 'aboutIntro',
        label: 'Introduction & Profile',
        order: 1,
        isVisible: true,
        content: {
          eyebrow: 'About',
          heading: 'Engineering systems built to endure scale and scrutiny.',
          bio: 'I am a software engineer focused on full-stack web applications, backend APIs, and distributed systems tooling. Over the past few years I have built observability pipelines, modular content management platforms, and developer-facing interfaces with an emphasis on correctness and maintainability.',
          profileImage: heroImg,
          profileImageAlt: 'Alex Rivera profile visual',
        },
      },
      {
        sectionKey: 'about-background',
        sectionType: 'timeline',
        label: 'Professional Background & Journey',
        order: 2,
        isVisible: true,
        content: {
          heading: 'Professional Background',
          items: [
            {
              period: '2024 — Present',
              title: 'Full-Stack Software Engineer',
              organization: 'CloudScale Systems (Sample)',
              description: 'Led backend REST API design, React admin tooling, and telemetry dashboards serving internal engineering teams.',
            },
            {
              period: '2022 — 2024',
              title: 'Software Engineer',
              organization: 'MetricLab Software (Sample)',
              description: 'Engineered data ingestion workers, schema validation layers, and accessible customer-facing web applications.',
            },
          ],
        },
      },
      {
        sectionKey: 'about-education',
        sectionType: 'listBlock',
        label: 'Education',
        order: 3,
        isVisible: true,
        content: {
          heading: 'Education',
          items: [
            {
              title: 'B.S. in Computer Science',
              subtitle: 'State University of Technology (Sample) • 2018 — 2022',
              description: 'Focused on operating systems, database internals, computer networks, and software engineering.',
            },
          ],
        },
      },
      {
        sectionKey: 'about-achievements',
        sectionType: 'listBlock',
        label: 'Key Achievements & Certifications',
        order: 4,
        isVisible: true,
        content: {
          heading: 'Key Achievements',
          items: [
            {
              title: 'Open-Source Telemetry Contributor',
              subtitle: '2025',
              description: 'Submitted performance optimizations reducing batch serialization overhead in tracing tooling.',
            },
            {
              title: 'Cloud Architecture Certification',
              subtitle: '2024',
              description: 'Validated expertise in resilient deployments, HTTPS termination, and least-privilege IAM.',
            },
          ],
        },
      },
      {
        sectionKey: 'about-objectives',
        sectionType: 'dualInfo',
        label: 'Career Objectives & Interests',
        order: 5,
        isVisible: true,
        content: {
          leftHeading: 'Career Objectives',
          leftBody:
            'Seeking roles where I can own end-to-end architecture across backend services, databases, and clean user interfaces while collaborating closely with product-minded engineers.',
          rightHeading: 'Professional Interests',
          rightItems: [
            'Distributed systems & observability',
            'Developer tooling & CMS architectures',
            'Database indexing & query performance',
            'Web accessibility & privacy-first analytics',
          ],
        },
      },
    ],
  },
  skills: {
    pageKey: 'skills',
    title: 'Skills Page',
    slug: '/skills',
    status: 'published',
    version: 2,
    updatedAt: '2026-12-10 18:05',
    seo: {
      metaTitle: 'Skills — Alex Rivera',
      metaDescription: 'Technical skills organized by engineering domain and project evidence.',
    },
    sections: [
      {
        sectionKey: 'skills-header',
        sectionType: 'pageHeader',
        label: 'Page Header',
        order: 1,
        isVisible: true,
        content: {
          eyebrow: 'Technical Stack',
          heading: 'Technical Capabilities & Stack',
          subheading:
            'Skills are organized by domain with practical context rather than arbitrary percentage bars. Every item maps directly to real builds and production workflows.',
        },
      },
    ],
  },
  projects: {
    pageKey: 'projects',
    title: 'Projects Page',
    slug: '/projects',
    status: 'has_unpublished_changes',
    version: 5,
    updatedAt: '2026-12-19 11:15',
    seo: {
      metaTitle: 'Projects — Alex Rivera',
      metaDescription: 'Software engineering case studies covering architecture, trade-offs, and implementations.',
    },
    sections: [
      {
        sectionKey: 'projects-header',
        sectionType: 'pageHeader',
        label: 'Page Header',
        order: 1,
        isVisible: true,
        content: {
          eyebrow: 'Case Studies',
          heading: 'Engineering Case Studies',
          subheading:
            'Deep dives into completed systems and active work-in-progress builds—covering problem framing, architecture, and lessons learned.',
        },
      },
    ],
  },
  contact: {
    pageKey: 'contact',
    title: 'Contact Page',
    slug: '/contact',
    status: 'published',
    version: 2,
    updatedAt: '2026-12-08 16:30',
    seo: {
      metaTitle: 'Contact — Alex Rivera',
      metaDescription: 'Reach out for engineering roles, collaborations, or technical discussions.',
    },
    sections: [
      {
        sectionKey: 'contact-header',
        sectionType: 'pageHeader',
        label: 'Contact Introduction',
        order: 1,
        isVisible: true,
        content: {
          eyebrow: 'Contact',
          heading: 'Get in Touch',
          subheading:
            'Have an engineering role, project idea, or architecture question? Send a message below or connect through a direct channel.',
        },
      },
    ],
  },
};
