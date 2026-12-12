# IndiaHelpDesk – Project Audit (`Phase 0`)

**Audit Date:** 2026-12-12  
**Workspace:** `d:\Btech DU\IndiaHelpDesk`

## 1. Architecture Summary
- **Monorepo Layout:** Separate `frontend/`, `backend/`, and `docs/` directories orchestrated by root `package.json`.
- **Frontend:** Next.js `16.5.1` (Turbopack), React `19.3.1`, TypeScript `^5`, Tailwind CSS `4.3.3`, TanStack Query `^5.108.7`, Axios `^1.22.0`, React Hook Form `^7.93.0`, Zod `^4.6.7`, Lucide React `^1.89.0`, Framer Motion `^15.0.2`.
- **Backend:** Node.js, Express `^5.3.0`, Mongoose `^9.13.3`, JWT (`jsonwebtoken`), `bcryptjs`, `zod`, `helmet`, `cors`, `express-rate-limit`.
- **Database:** MongoDB Atlas (`india_helpdesk`).
- **Automated Test Tooling:** Node built-in test runner (`node --test src/tests/*.test.js`), `supertest`, `mongodb-memory-server`.

## 2. Environment & Secret Hygiene
- `backend/.env` is excluded by both root `.gitignore` and `backend/.gitignore`.
- `backend/.env.example` contains placeholders only (`PORT`, `NODE_ENV`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `FRONTEND_URL`, `AI_PROVIDER`, `GEMINI_API_KEY`, `AI_MODEL`, `AI_EMBEDDING_MODEL`, `OPENAI_API_KEY`).
- Frontend exposes only `NEXT_PUBLIC_API_URL` across `sitemap.ts`, `apiClient.ts`, `userApiClient.ts`, and `publicContentService.ts`. Zero backend secrets or AI keys are referenced in `frontend/src/`.
- Note: `GEMINI_API_KEY` and `OPENAI_API_KEY` are currently unset in `backend/.env`, so the AI assistant operates in deterministic grounded-RAG fallback mode.

## 3. Codebase Checks
- **Role Architecture:** Zero `superadmin` references found in `backend/src/**/*.js`. Only `admin` and `user` roles exist, backed by separate `admins` and `users` collections.
- **Public Image/Illustration Assets:** All 8 expected unDraw SVGs exist under `frontend/public/illustrations/` (`ai-assistant.svg`, `application-guide.svg`, `digital-documents.svg`, `document-checklist.svg`, `government-schemes.svg`, `hero-government.svg`, `search-services.svg`, `student-scholarship.svg`).
- **i18n Completeness:** `npm --prefix frontend run i18n:audit` passed with `414/414` keys present across `en`, `hi`, and `gu`.
