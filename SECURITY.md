# Security & Privacy Architecture

## Authentication & Session Security
- Admin passwords are hashed with `bcryptjs` (cost 12); `passwordHash` uses `select: false` and is stripped in `toJSON`.
- Sessions use signed JWTs stored in `HttpOnly`, `SameSite=Lax` cookies (`Secure` enforced in production). No JWTs are stored in `localStorage` or `sessionStorage`.
- All `/api/admin/*` endpoints (except `/login` and `/logout`) require `requireAuth`.
- Login returns identical generic `401` errors for unknown emails and wrong passwords and is protected by dedicated rate limiting (`10 req / 15 min`).

## Application Hardening
- `helmet()` security headers enabled; `x-powered-by` disabled.
- Strict CORS origin allowlist via `CLIENT_URL` (wildcard `*` rejected in production).
- Request body size limits (`100kb` JSON/URL-encoded).
- Server-side Zod validation across every route and CMS section type.
- Centralized CMS Section Schema Registry rejects unknown section types, `<script>` tags, event-handler attributes, and `javascript:` URLs.
- Uploads use memory-only Multer buffers, MIME + extension allowlist matching, configurable `MAX_UPLOAD_SIZE_MB`, and server-side Cloudinary deletion keyed strictly by MongoDB `MediaAsset._id`.
- Contact form includes rate limiting (`5 req / 15 min`) and silent honeypot spam filtering.
- Production error handler suppresses stack traces and internal error details.

## Privacy-First Analytics
- Strictly **opt-in**: no `visitorId`, `sessionId`, or tracking events are generated before explicit consent.
- Rejecting consent creates **zero** `Visitor`, `Session`, or `PageView` documents.
- Withdrawing consent immediately stops tracking, clears local identifiers, and deletes all records belonging to that `visitorId`.
- Zero IP addresses, zero raw user-agent strings, and zero browser/canvas/audio/WebGL fingerprints are stored.
- Referrers are sanitized to hostname only (query strings and fragments stripped).
- Admin routes (`/admin/*`) and API routes are excluded from tracking, and Admin analytics responses return **aggregated metrics only**.
