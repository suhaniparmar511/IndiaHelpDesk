# IndiaHelpDesk – Production Deployment Readiness (`Phase 12`)

## 1. Build, Typecheck & Lint Verification
- **TypeScript (`tsc --noEmit`):** Passed (`0` errors).
- **ESLint (`npm --prefix frontend run lint`):** Passed (`0` errors, `5` pre-existing warnings).
- **Next.js Production Build (`npm run build:frontend`):** Passed (`46/46` routes compiled).
- **Backend Integration & AI Suite (`npm --prefix backend test`):** Passed (`17/17` tests).

## 2. Deployment Checklist (Vercel + Render + MongoDB Atlas)
- **Vercel (Frontend):** Set `NEXT_PUBLIC_API_URL` to the production Render backend `/api` URL.
- **Render (Backend):** Set `NODE_ENV=production`, `MONGODB_URI`, strong `JWT_SECRET`, `FRONTEND_URL` (production Vercel origin), and optional `GEMINI_API_KEY` / `OPENAI_API_KEY`.
- **MongoDB Atlas:** Confirm IP allowlist/network access, least-privilege DB user for `india_helpdesk`, and automated backups.

## 3. Pre-Launch Blockers for Full Production
1. **Official Data Verification:** `0 / 52` services/schemes and `0 / 54` official sources are currently marked `verified` in `india_helpdesk`. Admin review and manual verification are required before full public launch.
2. **External AI Provider Key (Optional for Beta, Recommended for Prod):** `GEMINI_API_KEY` and `OPENAI_API_KEY` are currently unset in `backend/.env`.
3. **Live Browser QA:** Run a manual or Chrome-debugging pass across `360px`/`768px`/`1440px` viewports.
