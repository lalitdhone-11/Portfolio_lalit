# Software Engineer Portfolio + Admin CMS

Full-stack Software Engineer Portfolio with a private, admin-controlled CMS (`DevStudio CMS` dark design system), privacy-first opt-in analytics, and MongoDB-backed publishing without frontend redeployment.

## Stack

- **Frontend (`client/`):** React 18, Vite 6, JavaScript (ESM), React Router 6, Tailwind CSS 3, Recharts 2
- **Backend (`server/`):** Node.js, Express 4, MongoDB / Mongoose 8, Zod, Helmet, CORS, `express-rate-limit`, JWT (`HttpOnly` cookie), `bcryptjs`, Cloudinary, Multer
- **Testing:** Vitest + Supertest (backend), ESLint (frontend + backend)

## Project Structure

```text
Portfolio/
├── client/             # React + Vite frontend
├── server/             # Express + Mongoose REST API
├── design-preference/  # Reference Google Stitch exports (untouched)
├── prd.md              # Product Requirements Document
├── render.yaml         # Render backend blueprint
├── DEPLOYMENT.md       # Vercel + Render + Atlas deployment guide
├── ENVIRONMENT.md      # Environment variable reference
└── SECURITY.md         # Security & privacy architecture
```

## Local Setup

1. **Install dependencies**
   ```bash
   cd server && npm install
   cd ../client && npm install
   ```
2. **Configure environment files**
   - Copy `server/.env.example` → `server/.env` and set `MONGODB_URI` and `JWT_SECRET`.
   - Copy `client/.env.example` → `client/.env` (default `VITE_API_BASE_URL=/api`).
3. **Seed initial database (idempotent)**
   ```bash
   cd server
   npm run seed
   ```
   Set `ADMIN_SEED_EMAIL` and `ADMIN_SEED_PASSWORD` in `server/.env` only when creating the initial admin account. Existing admin credentials are never overwritten.
4. **Run development servers**
   ```bash
   # Terminal 1 (API on :5000)
   cd server && npm run dev

   # Terminal 2 (UI on :5173 with /api proxy)
   cd client && npm run dev
   ```

## Scripts

- **Frontend (`client/`):** `npm run dev`, `npm run build`, `npm run preview`, `npm run lint`
- **Backend (`server/`):** `npm run dev`, `npm start`, `npm run seed`, `npm run lint`, `npm test`

> **Windows note:** Both `client/package.json` and `server/package.json` include `"rollup": "npm:@rollup/wasm-node@4.71.1"` so Vite and Vitest run cleanly on machines where Windows Application Control restricts native `.node` Rollup addons.
