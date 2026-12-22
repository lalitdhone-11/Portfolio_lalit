# Environment Variables Reference

Never commit real `.env` files or secrets to Git.

## Frontend (`client/.env`)

| Variable | Example | Description |
|---|---|---|
| `VITE_API_BASE_URL` | `/api` | Base URL for API requests. Use `/api` with Vite dev proxy or Vercel rewrites. |

## Backend (`server/.env`)

| Variable | Required in Prod | Example | Description |
|---|---|---|---|
| `NODE_ENV` | Yes | `production` | `development`, `test`, or `production` |
| `PORT` | Yes | `5000` | Express server listen port |
| `APP_NAME` | No | `Portfolio CMS API` | Service label returned by `/api/health` |
| `CLIENT_URL` | Yes | `https://yourdomain.com` | Comma-separated allowed CORS origins (no `*` in prod) |
| `MONGODB_URI` | Yes | `mongodb+srv://...` | MongoDB Atlas connection string |
| `JWT_SECRET` | Yes (≥32 chars) | `<random-32+-char-secret>` | Secret for signing Admin session JWTs |
| `JWT_EXPIRES_IN` | No | `1d` | JWT expiration duration |
| `COOKIE_NAME` | No | `portfolio_admin_token` | `HttpOnly` auth cookie name |
| `RATE_LIMIT_WINDOW_MS` | No | `900000` | General `/api` rate-limit window (ms) |
| `RATE_LIMIT_MAX_REQUESTS` | No | `100` | Max requests per window per client |
| `MAX_UPLOAD_SIZE_MB` | No | `5` | Max allowed upload size (images & PDFs) |
| `CLOUDINARY_CLOUD_NAME` | For uploads | `<cloud-name>` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | For uploads | `<api-key>` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | For uploads | `<api-secret>` | Cloudinary API secret |
| `RESEND_API_KEY` | For email alerts | `<resend-api-key>` | Resend API key for contact form notifications (server-side only) |
| `CONTACT_NOTIFICATION_EMAIL` | For email alerts | `lalitdhone11@gmail.com` | Recipient inbox for contact form notifications |
| `CONTACT_FROM_EMAIL` | For email alerts | `Portfolio <onboarding@resend.dev>` | Verified sender address in Resend |
| `ADMIN_SEED_EMAIL` | Seed only | `admin@example.com` | Initial admin email (never overwrites existing admin) |
| `ADMIN_SEED_PASSWORD` | Seed only | `<strong-password>` | Initial admin password (hashed with bcryptjs) |
