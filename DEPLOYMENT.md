# Deployment Guide

Production topology: **Vercel (frontend)** + **Render (backend API)** + **MongoDB Atlas (database)** + **Cloudinary (media/resume storage)**.

## 1. MongoDB Atlas

1. Create an Atlas cluster and a dedicated database user with least-privilege `readWrite` access to your `portfolio` database only.
2. Restrict **Network Access** to Render's outbound IPs (or approved IP allowlist).
3. Copy the connection string into Render's `MONGODB_URI` environment variable.
4. Enable automated daily snapshots/backups in Atlas.
5. Run the idempotent seed script once from a trusted environment against Atlas:
   ```bash
   cd server
   MONGODB_URI="<atlas-uri>" ADMIN_SEED_EMAIL="<email>" ADMIN_SEED_PASSWORD="<strong-password>" npm run seed
   ```

## 2. Cloudinary

1. Create a Cloudinary account and restrict allowed upload formats in Upload Presets / Security settings to images and PDFs.
2. Copy `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` into Render environment variables.

## 2b. Resend Email Notifications

1. Create a Resend account and verify your sending domain (or use `onboarding@resend.dev` for testing).
2. Generate an API key and set these Render environment variables:
   - `RESEND_API_KEY`
   - `CONTACT_NOTIFICATION_EMAIL` (e.g., `lalitdhone11@gmail.com`)
   - `CONTACT_FROM_EMAIL` (e.g., `Portfolio <notifications@yourdomain.com>`)
3. If Resend variables are omitted, contact form submissions continue saving safely to MongoDB without sending email.

## 3. Backend — Render

1. Connect the repository and select `render.yaml` (or configure manually):
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
2. Set required secrets (`sync: false` in `render.yaml`):
   - `CLIENT_URL` — your exact Vercel production URL (e.g., `https://yourdomain.com`), no wildcard `*`
   - `MONGODB_URI`
   - `JWT_SECRET` — cryptographically random string, at least 32 characters
   - `CLOUDINARY_*` credentials
3. Confirm `/api/health` returns `200` and `/api/ready` returns `200` (`database.status: "connected"`).

## 4. Frontend — Vercel

1. Import the repository with **Root Directory** set to `client`.
2. Build Command: `npm run build` | Output Directory: `dist`.
3. Set `VITE_API_BASE_URL=/api`.
4. To keep Admin `HttpOnly; SameSite=Lax` auth cookies first-party, add a rewrite in `client/vercel.json` **above** the SPA fallback rewrite:
   ```json
   { "source": "/api/:path*", "destination": "https://<your-render-service>.onrender.com/api/:path*" },
   { "source": "/sitemap.xml", "destination": "https://<your-render-service>.onrender.com/sitemap.xml" }
   ```
5. Enable HTTPS on your custom domain.

## 5. Analytics Retention Cleanup

Retention is configured inside **Admin → Analytics → Privacy & Retention Controls** (default `90` days). Schedule a recurring authenticated cron job or run the cleanup button periodically to call `POST /api/admin/analytics/cleanup`, which deletes `PageView`, `Session`, and `Visitor` documents older than `retentionDays`.
