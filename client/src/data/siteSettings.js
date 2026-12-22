import avatarImg from '../assets/images/image_1.png';

/**
 * Editable placeholder global settings mirroring the future MongoDB `siteSettings` collection.
 * Note: Admin routes are intentionally excluded from public navigation per PRD §4.2.
 */
export const defaultSiteSettings = {
  siteName: 'Alex Rivera',
  developerName: 'Alex Rivera',
  initials: 'AR',
  role: 'Software Engineer',
  tagline: 'Distributed systems, resilient APIs & developer tools.',
  availability: {
    label: 'Available for opportunities',
    active: true,
  },
  profileImage: avatarImg,
  resumeUrl: '#resume-placeholder',
  publicEmail: 'alex.rivera@example.com',
  location: 'San Francisco, CA / Remote',
  responseTime: 'Typically responds within 24 hours.',
  navItems: [
    { label: 'Home', to: '/' },
    { label: 'About', to: '/about' },
    { label: 'Skills', to: '/skills' },
    { label: 'Projects', to: '/projects' },
    { label: 'Contact', to: '/contact' },
  ],
  socialLinks: [
    { label: 'GitHub', url: 'https://github.com', icon: 'code' },
    { label: 'LinkedIn', url: 'https://linkedin.com', icon: 'work' },
    { label: 'Email', url: 'mailto:alex.rivera@example.com', icon: 'mail' },
  ],
  footer: {
    copyright: '© 2026 Alex Rivera. Built with precision.',
  },
  seoDefaults: {
    metaTitle: 'Alex Rivera — Software Engineer',
    metaDescription:
      'Software engineer portfolio featuring distributed systems, full-stack applications, architecture notes, and technical case studies.',
  },
};
