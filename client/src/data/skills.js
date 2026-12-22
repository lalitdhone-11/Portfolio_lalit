/**
 * Editable placeholder skills mirroring the future MongoDB `skills` collection.
 * Supports all 7 categories defined in PRD §6.3 without misleading percentages.
 */
export const skillCategories = [
  'Programming Languages',
  'Frontend Development',
  'Backend Development',
  'Databases',
  'Frameworks and Libraries',
  'Developer Tools',
  'Other Technical Skills',
];

export const initialSkills = [
  { id: 'sk-1', name: 'JavaScript (ES2023)', category: 'Programming Languages', icon: 'javascript', description: 'Async runtimes, browser APIs, and modern full-stack application architecture.', experienceLevel: 'Core', displayOrder: 1, isVisible: true },
  { id: 'sk-2', name: 'Go', category: 'Programming Languages', icon: 'terminal', description: 'Concurrent network services, gRPC collectors, and high-throughput CLI tools.', experienceLevel: 'Core', displayOrder: 2, isVisible: true },
  { id: 'sk-3', name: 'Python', category: 'Programming Languages', icon: 'code', description: 'Data pipelines, evaluation harnesses, FastAPI services, and automation scripts.', experienceLevel: 'Proficient', displayOrder: 3, isVisible: true },
  { id: 'sk-4', name: 'Rust', category: 'Programming Languages', icon: 'memory', description: 'Systems programming, async Tokio services, and WebAssembly targets.', experienceLevel: 'Working', displayOrder: 4, isVisible: true },
  { id: 'sk-5', name: 'SQL', category: 'Programming Languages', icon: 'database', description: 'Query planning, indexing strategies, window functions, and schema design.', experienceLevel: 'Core', displayOrder: 5, isVisible: true },

  { id: 'sk-6', name: 'React.js', category: 'Frontend Development', icon: 'web', description: 'Composable UI systems, accessible state patterns, and performance profiling.', experienceLevel: 'Core', displayOrder: 6, isVisible: true },
  { id: 'sk-7', name: 'HTML5 & Semantic CSS', category: 'Frontend Development', icon: 'html', description: 'WCAG-aware markup, responsive CSS Grid/Flexbox, and design token systems.', experienceLevel: 'Core', displayOrder: 7, isVisible: true },
  { id: 'sk-8', name: 'Tailwind CSS', category: 'Frontend Development', icon: 'palette', description: 'Utility-first styling synchronized to structured dark-mode tokens.', experienceLevel: 'Core', displayOrder: 8, isVisible: true },

  { id: 'sk-9', name: 'Node.js & Express', category: 'Backend Development', icon: 'dns', description: 'REST APIs, middleware architecture, rate limiting, and secure auth flows.', experienceLevel: 'Core', displayOrder: 9, isVisible: true },
  { id: 'sk-10', name: 'gRPC & REST', category: 'Backend Development', icon: 'api', description: 'Contract-first service boundaries, schema validation, and idempotent APIs.', experienceLevel: 'Proficient', displayOrder: 10, isVisible: true },
  { id: 'sk-11', name: 'Authentication & Security', category: 'Backend Development', icon: 'shield', description: 'HttpOnly session cookies, bcrypt hashing, CORS, CSRF, and input hardening.', experienceLevel: 'Core', displayOrder: 11, isVisible: true },

  { id: 'sk-12', name: 'MongoDB Atlas', category: 'Databases', icon: 'storage', description: 'Document modeling, atomic updates, aggregation pipelines, and TTL indexes.', experienceLevel: 'Core', displayOrder: 12, isVisible: true },
  { id: 'sk-13', name: 'PostgreSQL', category: 'Databases', icon: 'table_chart', description: 'Relational modeling, transactions, full-text search, and pgvector indexing.', experienceLevel: 'Proficient', displayOrder: 13, isVisible: true },
  { id: 'sk-14', name: 'Redis', category: 'Databases', icon: 'bolt', description: 'Low-latency caching, sliding-window rate limits, and pub/sub coordination.', experienceLevel: 'Proficient', displayOrder: 14, isVisible: true },

  { id: 'sk-15', name: 'Mongoose & Zod', category: 'Frameworks and Libraries', icon: 'schema', description: 'Runtime payload validation and typed schema enforcement at API boundaries.', experienceLevel: 'Core', displayOrder: 15, isVisible: true },
  { id: 'sk-16', name: 'Recharts', category: 'Frameworks and Libraries', icon: 'monitoring', description: 'Responsive data visualizations for time-series and distribution metrics.', experienceLevel: 'Proficient', displayOrder: 16, isVisible: true },

  { id: 'sk-17', name: 'Git & GitHub Actions', category: 'Developer Tools', icon: 'account_tree', description: 'Trunk-based workflows, automated linting, test suites, and CI pipelines.', experienceLevel: 'Core', displayOrder: 17, isVisible: true },
  { id: 'sk-18', name: 'Docker', category: 'Developer Tools', icon: 'deployed_code', description: 'Multi-stage reproducible container builds and local compose environments.', experienceLevel: 'Proficient', displayOrder: 18, isVisible: true },
  { id: 'sk-19', name: 'Vite & ESLint', category: 'Developer Tools', icon: 'build', description: 'Fast HMR bundling, tree-shaking, code splitting, and static analysis.', experienceLevel: 'Core', displayOrder: 19, isVisible: true },

  { id: 'sk-20', name: 'System Design', category: 'Other Technical Skills', icon: 'hub', description: 'Distributed trade-offs, fault isolation, observability, and capacity planning.', experienceLevel: 'Core', displayOrder: 20, isVisible: true },
];
