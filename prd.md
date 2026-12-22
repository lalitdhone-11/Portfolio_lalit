# Product Requirements Document (PRD)
## Software Engineer Portfolio Website

**Version:** 1.0  
**Status:** Initial Draft  
**Product type:** Full-stack personal portfolio + content management system (CMS)  
**Audience:** Recruiters, engineering managers, software developers, and potential collaborators

---

## 1. Product Overview

The Software Engineer Portfolio is a modern, responsive, full-stack web application that presents the developer's professional identity, technical skills, software projects, and contact information in one place.

The product also includes a private Admin Dashboard. The administrator must be able to manage the content and visibility of every public page without editing source code.

### Product vision

Create a professional digital identity that demonstrates not only what the developer has built, but also how the developer thinks, designs systems, and solves engineering problems.

### Primary objectives

1. Establish a professional online presence.
2. Showcase technical skills and completed or in-progress projects accurately.
3. Help recruiters evaluate the developer quickly.
4. Make professional contact straightforward.
5. Provide privacy-conscious website analytics.
6. Allow the administrator to manage all public website content through a CMS.
7. Build a secure, maintainable, and scalable application.

---

## 2. Target Users

### 2.1 Technical recruiters
- Understand the developer's profile quickly.
- Review skills and projects.
- Download the resume.
- Find contact details and professional links.

### 2.2 Engineering managers
- Evaluate technical depth and project architecture.
- Understand engineering decisions and challenges.
- Review technologies, GitHub repositories, and live demos.

### 2.3 Developers and collaborators
- Explore technical implementations.
- Review source code and project case studies.
- Connect professionally.

---

## 3. Technology Stack

### Frontend
- React.js
- Vite
- JavaScript
- React Router
- CSS or Tailwind CSS
- Axios or Fetch API
- Recharts for dashboard charts

### Backend
- Node.js
- Express.js
- REST APIs
- Mongoose
- Secure admin authentication
- Server-side validation and error handling

### Database
- MongoDB Atlas
- Mongoose schemas and indexes
- TTL indexes for retention-based analytics records where appropriate

### Development tools
- Google Stitch: UI/UX design
- Google Antigravity: AI-assisted coding and implementation
- Git and GitHub: version control
- Postman: API testing
- ESLint: code quality

### Suggested deployment
- Frontend: Vercel or equivalent
- Backend: Render or equivalent Node.js hosting
- Database: MongoDB Atlas
- Custom domain with HTTPS

Final hosting providers can be selected during deployment planning.

---

## 4. Application Structure

The application has two major areas.

### 4.1 Public portfolio

Public routes:
- `/` — Home
- `/about` — About
- `/skills` — Skills
- `/projects` — Projects
- `/projects/:slug` — Project details
- `/contact` — Contact

### 4.2 Private administration

Suggested routes:
- `/admin/login`
- `/admin/dashboard`
- `/admin/pages`
- `/admin/pages/:pageKey`
- `/admin/projects`
- `/admin/skills`
- `/admin/messages`
- `/admin/analytics`
- `/admin/settings`

Admin routes and APIs must be protected. Admin controls must not appear in public navigation.

---

## 5. Critical Requirement: Full Admin-Controlled CMS

**This is a core product requirement, not an optional enhancement.**

Every public page must be manageable through the Admin Dashboard. The owner must not need to edit React source code to update normal portfolio content.

The CMS must support:
- Edit text and headings.
- Add, edit, and remove supported content items.
- Upload or replace images.
- Edit button labels and URLs.
- Reorder sections and items.
- Show or hide sections.
- Save drafts.
- Preview draft changes.
- Publish changes.
- Manage page metadata and SEO fields.

### Publishing behaviour
- Public pages display published content only.
- Draft content is visible only to authorized administrators in preview.
- Publishing updates the content served by the backend without requiring a frontend rebuild or redeployment.
- Provide clear save, publish, loading, success, and error states.

### CMS architecture guidance
Use structured, typed section data rather than allowing arbitrary code or raw HTML to be entered into the CMS.

Recommended entities:
- `Page`: page key, title, slug, SEO metadata, publication state.
- `PageSection`: page reference, section type, structured content, order, visibility, publication state.
- `SiteSettings`: global branding, navigation, social links, footer, resume, and theme settings.
- `Project`: project case-study content and links.
- `Skill`: skill name, category, icon, description, and order.

For reliable publishing, consider draft and published versions or a versioned page-content document. Avoid partially publishing a page when several sections are updated together.

---

## 6. Functional Requirements

### 6.1 Home page — `/`

Purpose: Introduce the developer and encourage visitors to explore the portfolio.

Sections:
1. Navbar: logo/name, navigation, resume CTA, mobile menu.
2. Hero: developer name, professional title, introduction, profile image, CTAs, social links, availability.
3. Featured projects.
4. Skills preview.
5. About preview.
6. Contact CTA.
7. Footer.

Admin controls:
- Edit all text, images, links, labels, and availability status.
- Select featured projects.
- Reorder, hide, or show supported sections.
- Configure navigation and footer content.

Acceptance criteria:
- Visitors understand the developer's role and value quickly.
- CTAs and links work.
- Resume download works.
- Layout is responsive.
- Published CMS changes appear without frontend redeployment.

### 6.2 About page — `/about`

Sections:
- Introduction and profile image.
- Professional background.
- Education.
- Development journey.
- Career objectives.
- Professional interests.
- Achievements or certifications.
- Resume download.

Admin controls:
- Edit all text and images.
- Add, edit, delete, and reorder education or achievement entries.
- Show or hide supported sections.

Acceptance criteria:
- Information is easy to scan.
- Empty optional sections are not shown publicly.
- Layout works on mobile and desktop.

### 6.3 Skills page — `/skills`

Suggested categories:
- Programming Languages.
- Frontend Development.
- Backend Development.
- Databases.
- Frameworks and Libraries.
- Developer Tools.
- Other Technical Skills.

Each skill may contain:
- Name.
- Icon.
- Category.
- Short description.
- Optional experience level.
- Display order.
- Visibility status.

Admin controls:
- Add, edit, delete, categorize, reorder, and hide/show skills.

Avoid misleading percentage-based skill ratings. Prefer categories and evidence from actual projects.

### 6.4 Projects page — `/projects`

Features:
- Project grid.
- Project thumbnail.
- Name and summary.
- Technology tags.
- Category and status.
- GitHub link.
- Live demo link.
- Featured flag.
- Category filters.

Suggested filters:
- All
- Frontend
- Backend
- Full Stack
- AI/ML
- Other

Admin controls:
- Full project CRUD.
- Upload thumbnail and screenshots.
- Edit descriptions and case-study content.
- Manage technologies, category, status, and links.
- Mark as featured.
- Set display order.
- Save draft and publish.

Only genuinely completed projects should be presented as completed. Clearly label work in progress.

### 6.5 Project details — `/projects/:slug`

Sections:
1. Project overview.
2. Problem statement.
3. Proposed solution.
4. Key features.
5. Technology stack.
6. Architecture overview or diagram.
7. Development challenges.
8. Screenshots/gallery.
9. GitHub repository.
10. Live demo.

All project detail content must be manageable through Admin Dashboard.

Acceptance criteria:
- Slugs are unique.
- Unknown slugs show a proper not-found page.
- External links work.
- Missing optional sections are hidden gracefully.

### 6.6 Contact page — `/contact`

Fields:
- Full name.
- Email address.
- Subject.
- Message.

Features:
- Client-side and server-side validation.
- Email format validation.
- Spam protection and rate limiting.
- Loading, success, and error states.
- Store submissions in MongoDB.

Admin controls:
- Edit contact introduction.
- Update public email and social links.
- Change availability status.
- Configure form settings.
- View and manage submitted messages.

Acceptance criteria:
- Valid submissions are stored.
- Invalid input is rejected.
- Spam submissions are rate-limited.
- Private data is not exposed unnecessarily.

---

## 7. Admin Dashboard Requirements

### 7.1 Authentication

Route: `/admin/login`

Features:
- Email and password login.
- Password hashing with bcrypt or an equivalent password-hashing algorithm.
- Secure session/token handling.
- Protected routes and APIs.
- Logout.
- Login rate limiting.

Prefer secure, HttpOnly, Secure, SameSite cookies for browser-based admin sessions where practical. If JWT is used, define token expiry, refresh, revocation, and storage strategy.

Acceptance criteria:
- Only authorized admins can access admin data.
- Passwords are never stored in plaintext.
- Invalid login attempts are rejected.
- Authorization is checked on the backend, not only in React.

### 7.2 Dashboard overview

Metrics:
- Total visitors.
- Unique visitors.
- Page views.
- Sessions.
- Average session duration.
- Most visited pages.
- Traffic sources.
- Device categories.
- Recent contact messages.

Date filters:
- Today.
- Last 7 days.
- Last 30 days.
- Last 90 days.
- Custom range.

Charts:
- Visitors over time.
- Page views over time.
- Popular pages.
- Device distribution.
- Referral sources.

Display illustrative placeholder data only in design mockups. Production metrics must come from actual analytics records.

### 7.3 Page management

Provide a Pages screen listing:
- Home
- About
- Skills
- Projects
- Contact

For each page, provide:
- Edit page metadata.
- Manage sections.
- Add supported section.
- Edit section.
- Reorder sections.
- Show/hide section.
- Preview draft.
- Save draft.
- Publish.

Each section card should show:
- Section name and type.
- Visibility state.
- Display order.
- Edit action.
- Reorder controls.
- Delete action, where allowed.

The page editor should make the relationship between editable CMS content and the public page clear.

### 7.4 Project management

- Create, edit, and delete projects.
- Upload thumbnail and gallery images.
- Manage technologies and categories.
- Edit case-study content.
- Update GitHub and live-demo URLs.
- Set project status.
- Mark as featured.
- Reorder projects.
- Preview before publishing.

### 7.5 Skills management

- Add, edit, and delete skills.
- Select category.
- Upload/select icon.
- Reorder skills.
- Show/hide skills.

### 7.6 Contact messages

- List and view messages.
- Mark as read/unread.
- Archive.
- Delete.
- Filter by date and status.
- Paginate results.

### 7.7 Global settings

Manage:
- Website title/name.
- Developer display name.
- Logo and favicon.
- Profile image.
- Resume PDF.
- Public email.
- Social media URLs.
- SEO defaults.
- Open Graph image.
- Accent color or approved theme tokens.
- Footer content.
- Availability status.

---

## 8. Visitor Analytics and Privacy

### Objective
Understand how visitors use the portfolio while minimizing collection of personal data.

### Visitor identification
- Generate a cryptographically random first-party anonymous visitor ID.
- Generate a session ID for each session.
- Reuse identifiers only where permitted and consistent with the consent choice.
- Do not claim that an anonymous ID identifies a real person.

### Data that may be collected
- Anonymous visitor ID.
- Session ID.
- Page path and page title.
- Visit timestamp.
- Referrer source.
- Device category.
- Browser category.
- Operating-system category.
- Consent status where applicable.

### Do not implement covert fingerprinting
Do not collect canvas, audio, hardware, or other browser fingerprints to identify visitors. Do not use fingerprinting as a workaround when a visitor declines tracking.

Avoid storing raw IP addresses for permanent visitor identification. Apply data minimization to request logs and security logs as well.

### Consent and transparency
- Provide a clear privacy notice describing analytics purposes.
- Implement an appropriate consent mechanism where required.
- Respect withdrawal of consent.
- Avoid non-essential analytics before required consent is obtained.
- Provide a process for deletion requests where applicable.
- Define and document retention periods.
- Review the implementation against applicable privacy law, including India's DPDP framework and rules.

### Suggested initial retention policy
Proposed starting point, subject to legal and operational review:
- Raw page-view events: 90 days.
- Session records: 90 days.
- Anonymous visitor records: 90 days after last activity.
- Aggregated statistics: retain only as long as necessary.

Use TTL indexes only after the retention policy and deletion dependencies are finalized.

---

## 9. Database Requirements

Suggested MongoDB collections:

### `pages`
- `pageKey`
- `title`
- `slug`
- `seo`
- `status`
- `publishedVersion`
- `draftVersion`
- `createdAt`
- `updatedAt`

### `pageSections`
If sections are stored separately:
- `pageId`
- `sectionKey`
- `sectionType`
- `content`
- `order`
- `isVisible`
- `status`
- `updatedAt`

Choose either embedded versioned page sections or a separate section collection based on implementation needs. Avoid maintaining two competing sources of truth.

### `siteSettings`
- `siteName`
- `developerName`
- `logo`
- `favicon`
- `resumeUrl`
- `publicEmail`
- `socialLinks`
- `theme`
- `footer`
- `updatedAt`

### `projects`
- `title`
- `slug`
- `summary`
- `description`
- `thumbnail`
- `gallery`
- `technologies`
- `category`
- `features`
- `architecture`
- `challenges`
- `githubUrl`
- `liveDemoUrl`
- `status`
- `featured`
- `displayOrder`
- `publicationStatus`
- `createdAt`
- `updatedAt`

### `skills`
- `name`
- `icon`
- `category`
- `description`
- `experienceLevel` (optional)
- `displayOrder`
- `isVisible`

### `messages`
- `name`
- `email`
- `subject`
- `message`
- `status`
- `createdAt`

### `visitors`
- `visitorId`
- `firstVisitAt`
- `lastVisitAt`
- `consentStatus`
- `deviceCategory`
- `browserCategory`
- `operatingSystemCategory`

### `sessions`
- `sessionId`
- `visitorId`
- `startedAt`
- `lastActivityAt`
- `endedAt`
- `pageCount`
- `deviceCategory`

### `pageviews`
- `visitorId`
- `sessionId`
- `pagePath`
- `pageTitle`
- `referrer`
- `visitedAt`

### `admins`
- `email`
- `passwordHash`
- `role`
- `createdAt`
- `updatedAt`

Database requirements:
- Add indexes for frequently queried fields.
- Enforce unique indexes for admin email and project slug.
- Validate data at API boundaries and with schemas.
- Keep database credentials in environment variables.
- Restrict MongoDB Atlas network access.
- Never expose admin credentials or private analytics records to public APIs.

---

## 10. API Requirements

Base path: `/api`

### Public projects
- `GET /projects`
- `GET /projects/:slug`

### Public pages and settings
- `GET /pages/:pageKey`
- `GET /site-settings`

Only published content and safe public settings may be returned.

### Contact
- `POST /contact`

### Analytics
- `POST /analytics/visit`
- `POST /analytics/pageview`
- `POST /analytics/session/end`

### Admin authentication
- `POST /admin/login`
- `POST /admin/logout`
- `GET /admin/me`

### Admin pages and CMS
- `GET /admin/pages`
- `GET /admin/pages/:pageKey`
- `PUT /admin/pages/:pageKey/draft`
- `POST /admin/pages/:pageKey/publish`
- `POST /admin/pages/:pageKey/preview` (or an authenticated preview mechanism)

### Admin projects
- `GET /admin/projects`
- `POST /admin/projects`
- `PUT /admin/projects/:id`
- `DELETE /admin/projects/:id`

### Admin skills
- `GET /admin/skills`
- `POST /admin/skills`
- `PUT /admin/skills/:id`
- `DELETE /admin/skills/:id`

### Admin messages
- `GET /admin/messages`
- `PATCH /admin/messages/:id`
- `DELETE /admin/messages/:id`

### Admin analytics
- `GET /admin/analytics/overview`
- `GET /admin/analytics/visitors`
- `GET /admin/analytics/pageviews`
- `GET /admin/analytics/sources`

All admin endpoints must enforce authentication and authorization on the server. Apply pagination and date-range validation to analytics endpoints.

---

## 11. Non-Functional Requirements

### Performance
- Optimize images and use modern formats.
- Lazy-load below-the-fold media.
- Minimize unnecessary API requests.
- Paginate large datasets.
- Optimize database queries.
- Avoid unnecessary React re-renders.
- Target Lighthouse Performance 90+ on representative production pages, subject to realistic device/network testing.
- Aim for Google's good Core Web Vitals thresholds.

### Responsiveness
Support mobile phones, tablets, laptops, and desktop screens.

### Security
- HTTPS in production.
- Server-side input validation.
- Rate limiting.
- Secure authentication and authorization.
- Password hashing.
- Security headers.
- Strict CORS configuration.
- Protection against XSS, injection, and CSRF where applicable.
- Secrets only in environment variables.
- No secrets in frontend bundles.
- Safe file upload validation and storage.

### Accessibility
- Semantic HTML.
- Keyboard navigation.
- Accessible labels.
- Sufficient color contrast.
- Meaningful image alt text.
- Visible focus states.
- Respect reduced-motion preferences.

### SEO
- Page-specific title and description.
- Sitemap and robots.txt.
- Open Graph metadata.
- Semantic headings.
- Descriptive URLs.
- Structured data where appropriate.

---

## 12. UI/UX Requirements

### Design direction
Use the Developer X Webflow template as visual inspiration, not as a design to copy.

Characteristics:
- Premium dark theme.
- Minimal, professional layout.
- Strong typography.
- Subtle gradients.
- Consistent spacing.
- Smooth, restrained interactions.
- High-quality project cards.
- Clear navigation.
- Responsive layouts.

### Google Stitch deliverables
Design:
1. Home — desktop and mobile.
2. About — desktop and mobile.
3. Skills — desktop and mobile.
4. Projects — desktop and mobile.
5. Project details — desktop and mobile.
6. Contact — desktop and mobile.
7. Admin login.
8. Admin dashboard.
9. Admin page management.
10. Admin page editor with preview.
11. Admin project management.
12. Admin skills management.
13. Admin messages.
14. Admin analytics.
15. Admin settings.

### Google Antigravity responsibilities
- Inspect the approved designs and this PRD.
- Propose architecture before implementation.
- Build the React frontend.
- Build the Express backend.
- Integrate MongoDB Atlas.
- Implement the CMS publishing workflow.
- Implement admin authentication.
- Implement privacy-conscious analytics.
- Add tests and documentation.
- Work phase by phase and report files changed.

---

## 13. Testing Strategy

### Frontend
- Navigation and routing.
- Responsive layouts.
- Form validation.
- Project filtering and details.
- CMS loading, draft, preview, and publish states.
- Empty, loading, and error states.

### Backend
- API response validation.
- Invalid input handling.
- Authentication and authorization.
- Rate limiting.
- Database operations.
- File upload validation.

### CMS
- Admin can edit each public page.
- Admin can add, hide, show, and reorder supported sections.
- Draft content is not publicly visible.
- Published content appears on public pages without redeployment.
- Failed publishing does not corrupt the previous published version.

### Analytics
- Visitor and session creation.
- Repeat visit handling.
- Page-view recording.
- Consent enforcement.
- Retention and deletion behaviour.
- Dashboard aggregation.

### Security
- Unauthorized admin access.
- Invalid or expired credentials.
- Password handling.
- Input validation.
- Rate limiting.
- Secret exposure checks.
- CSRF/XSS protections where applicable.

---

## 14. MVP Scope

The first production release must include:

1. Five main public pages.
2. Project detail pages.
3. Fully admin-managed public page content.
4. Section visibility and ordering controls.
5. Draft, preview, and publish workflow.
6. Contact form with MongoDB persistence.
7. Secure admin login.
8. Project and skills management.
9. Basic private Admin Dashboard.
10. Privacy-conscious anonymous visitor analytics.
11. Page-view tracking.
12. Responsive design.
13. Production deployment with HTTPS.

Advanced analytics and additional CMS section types can be added after the MVP.

---

## 15. Out of Scope for Initial Release

- Visitor account registration.
- Public commenting.
- Live chat.
- Full CRM functionality.
- AI chatbot.
- Covert browser fingerprinting.
- Advertising or tracking-based monetization.
- Multi-tenant administration.
- Arbitrary code or HTML injection through the CMS.

---

## 16. Success Criteria

The product is successful when:
- All public pages work on desktop and mobile.
- Recruiters can explore projects and download the resume.
- Contact submissions are stored securely.
- Admin can manage all public page content without code changes.
- Draft and published content are separated correctly.
- Published CMS changes appear without frontend redeployment.
- Admin can securely manage projects and skills.
- Admin can view aggregated analytics.
- Analytics respects consent and privacy requirements.
- Important functionality passes the test suite.
- The production site runs over HTTPS.

---

## 17. Development Phases

### Phase 1 — Planning and architecture
Deliverables: approved PRD, sitemap, architecture, database plan, API plan.

### Phase 2 — UI/UX design
Tool: Google Stitch.  
Deliverables: public pages, admin pages, responsive designs, design system.

### Phase 3 — Frontend foundation
Tool: Google Antigravity.  
Deliverables: Vite setup, routing, reusable components, design tokens, public page shells.

### Phase 4 — Backend foundation
Deliverables: Express setup, MVC structure, validation, error handling, API foundation.

### Phase 5 — Database integration
Deliverables: MongoDB Atlas connection, Mongoose models, indexes, seed data.

### Phase 6 — CMS implementation
Deliverables: page editor, section management, drafts, preview, publishing, site settings.

### Phase 7 — Public content integration
Deliverables: public pages driven by published API content, projects and skills.

### Phase 8 — Admin dashboard
Deliverables: authentication, dashboard, project management, skills management, messages.

### Phase 9 — Analytics
Deliverables: consent-aware visitor/session/page-view tracking and aggregated dashboard.

### Phase 10 — Testing and deployment
Deliverables: automated tests, security review, performance review, production deployment, HTTPS, documentation.

---

## 18. Final Product Definition

The final product is a production-ready full-stack Software Engineer Portfolio Website with:

**Public application**
- Home
- About
- Skills
- Projects
- Project Details
- Contact

**Private application**
- Admin Login
- Dashboard
- Page CMS
- Project Management
- Skills Management
- Contact Message Management
- Visitor Analytics
- Global Settings

**Technology**
- React.js
- Node.js
- Express.js
- MongoDB Atlas

**AI-assisted workflow**
- Google Stitch for UI/UX.
- Google Antigravity for implementation.

**Core differentiator:** Every public page and its supported sections are managed through a private CMS with draft, preview, and publish functionality. Normal content changes must not require source-code edits or frontend redeployment.

---

**End of PRD — Version 1.0**
