# IndiaHelpDesk – Security & Privacy Audit (`Phase 9`)

## 1. Authentication & Authorization Controls
- **Collection Separation:** `Admin` (`admins`) and `User` (`users`) are isolated Mongoose models and auth middleware (`authenticateAdmin` vs `authenticateUser`).
- **Password Security:** `bcryptjs` hashing verified (`passwordHash` has `select: false` and `$2` prefix checks).
- **JWT & Expiration:** `verifyToken` rejects missing, tampered, and expired JWTs with `401`.
- **Account Status:** Suspended/inactive accounts are rejected with `403`.
- **No Superadmin:** Confirmed zero `superadmin` references in `backend/src/**/*.js`.

## 2. API & Transport Security
- **Helmet & CORS:** `helmet()` enabled globally; `cors(corsOptions)` restricts browser origins to `FRONTEND_URL` with `credentials: true`.
- **Rate Limiting:** `apiLimiter` (`300` req / 15 min) on `/api`, `authLimiter` (`20` req / 15 min) on auth routes.
- **Request Body Limits:** `express.json({ limit: "1mb" })` and `express.urlencoded({ extended: true, limit: "1mb" })`.
- **Debug Logging Gate:** `[auth:debug]` logs in `authService.js` are gated behind `env.nodeEnv === "development"` and never print passwords or hashes.

## 3. Frontend & AI Security
- **XSS / Code Injection Scan:** `Select-String` across `frontend/src/**/*.ts(x)` found `0` uses of `dangerouslySetInnerHTML` and `0` uses of `eval(`.
- **Secret Exposure:** Only `NEXT_PUBLIC_API_URL` is referenced in frontend code; AI API keys, JWT secrets, and MongoDB URIs are strictly backend-only.
- **AI Prompt Injection & Ownership:** Verified by `ai.test.js` test 4 (refuses prompt-injection attempts to reveal secrets/instructions, enforces user ownership on `chatconversations`, and blocks non-admins from `/api/admin/ai/*`).
