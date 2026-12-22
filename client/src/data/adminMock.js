/**
 * Illustrative placeholder data for Phase 1 Admin visual foundation only.
 * Production metrics and messages will come strictly from MongoDB APIs in later phases.
 */
export const mockAnalyticsOverview = {
  totalVisitors: 4820,
  uniqueVisitors: 3640,
  pageViews: 12490,
  sessions: 5210,
  avgSessionDuration: '2m 48s',
  deltaVisitors: '+14.2%',
  deltaViews: '+18.6%',
  deltaSessions: '+11.1%',
};

export const mockTrafficSeries = [
  { date: 'Dec 13', visitors: 540, pageViews: 1380 },
  { date: 'Dec 14', visitors: 610, pageViews: 1590 },
  { date: 'Dec 15', visitors: 720, pageViews: 1840 },
  { date: 'Dec 16', visitors: 685, pageViews: 1710 },
  { date: 'Dec 17', visitors: 790, pageViews: 2050 },
  { date: 'Dec 18', visitors: 840, pageViews: 2190 },
  { date: 'Dec 19', visitors: 635, pageViews: 1730 },
];

export const mockPopularPages = [
  { path: '/', title: 'Home', views: 4120, share: 33 },
  { path: '/projects', title: 'Projects', views: 2890, share: 23 },
  { path: '/projects/pulsetrace-observability', title: 'PulseTrace Case Study', views: 1940, share: 16 },
  { path: '/skills', title: 'Skills', views: 1410, share: 11 },
  { path: '/about', title: 'About', views: 1210, share: 10 },
  { path: '/contact', title: 'Contact', views: 920, share: 7 },
];

export const mockTrafficSources = [
  { source: 'Direct', visitors: 1620, percent: 34 },
  { source: 'GitHub', visitors: 1340, percent: 28 },
  { source: 'LinkedIn', visitors: 1090, percent: 22 },
  { source: 'Search', visitors: 510, percent: 11 },
  { source: 'Other', visitors: 260, percent: 5 },
];

export const mockDeviceDistribution = [
  { name: 'Desktop', value: 64, color: '#4D8EFF' },
  { name: 'Mobile', value: 28, color: '#ADC6FF' },
  { name: 'Tablet', value: 8, color: '#34D399' },
];

export const mockBrowserDistribution = [
  { browser: 'Chrome', share: 58 },
  { browser: 'Safari', share: 21 },
  { browser: 'Firefox', share: 13 },
  { browser: 'Edge / Other', share: 8 },
];

export const mockVisitorTimeline = [
  { id: 'v-9a4f', session: 's-4812', path: '/projects/pulsetrace-observability', device: 'Desktop', browser: 'Chrome', referrer: 'GitHub', timestamp: '2026-12-19 23:41' },
  { id: 'v-3c1e', session: 's-4811', path: '/', device: 'Mobile', browser: 'Safari', referrer: 'LinkedIn', timestamp: '2026-12-19 23:18' },
  { id: 'v-7b20', session: 's-4810', path: '/skills', device: 'Desktop', browser: 'Firefox', referrer: 'Direct', timestamp: '2026-12-19 22:55' },
  { id: 'v-1d8a', session: 's-4809', path: '/contact', device: 'Desktop', browser: 'Chrome', referrer: 'LinkedIn', timestamp: '2026-12-19 22:29' },
  { id: 'v-5e41', session: 's-4808', path: '/projects', device: 'Tablet', browser: 'Safari', referrer: 'Search', timestamp: '2026-12-19 21:54' },
];

export const mockMessages = [
  {
    id: 'msg-1',
    name: 'Elena Vance',
    email: 'elena.vance@example.com',
    subject: 'Staff Distributed Systems Engineer — Intro Chat',
    message:
      'Hi Alex, I came across your PulseTrace Observability write-up and liked how you handled tail sampling and backpressure. Would you be open to a 20-minute introductory chat next week about an engineering role on our platform team?',
    status: 'unread',
    createdAt: '2026-12-19 16:40',
  },
  {
    id: 'msg-2',
    name: 'Marcus Chen',
    email: 'marcus.chen@example.com',
    subject: 'Question on ShardKV eviction policy',
    message:
      'Great write-up on ShardKV. Curious how you benchmarked TinyLFU against plain LRU for skewed key distributions. Happy to swap notes!',
    status: 'read',
    createdAt: '2026-12-18 11:12',
  },
  {
    id: 'msg-3',
    name: 'Priya Nair',
    email: 'priya.nair@example.com',
    subject: 'Architecture review collaboration',
    message:
      'We are redesigning our internal CMS publishing workflow to eliminate partial updates. Would love to hear how you structured embedded version snapshots.',
    status: 'read',
    createdAt: '2026-12-16 09:28',
  },
  {
    id: 'msg-4',
    name: 'Jordan Brooks',
    email: 'jordan.brooks@example.com',
    subject: 'Speaking invitation — Local Engineering Meetup',
    message:
      'Would you be interested in giving a 20-minute technical talk on building privacy-first analytics without third-party trackers?',
    status: 'archived',
    createdAt: '2026-12-10 19:05',
  },
];
