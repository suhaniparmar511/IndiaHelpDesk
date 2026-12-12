# Backend Architecture

## Overview

The IndiaHelpDesk backend is a modular Node.js + Express.js REST API backed by MongoDB Atlas (via Mongoose). It is designed with strict separation of concerns:

```text
backend/src/
├── config/       # Environment loading, CORS policy, MongoDB Atlas connection
├── constants/    # Shared enums (languages, roles, statuses, types)
├── models/       # Mongoose schemas, relationships, and text/compound indexes
├── validators/   # Zod request validation schemas
├── middleware/   # JWT auth, RBAC, Zod validator, rate limiters, error & 404 handlers
├── services/     # Business logic, multilingual serialization, AdminLog recording
├── controllers/  # Thin HTTP request/response handlers
├── routes/       # Express route definitions
├── utils/        # AppError, asyncHandler, apiResponse, language, pagination
├── seed/         # Idempotent category seeding & dev-only fictional sample seed
└── ai/           # Reserved directory for future RAG/assistant integration
```

## Request Lifecycle

1. **Security Middleware (`app.js`):** `helmet()`, `cors(corsOptions)`, `apiLimiter`, `express.json({ limit: "1mb" })`.
2. **Routing (`routes/index.js`):** Mounted under `/api`.
3. **Auth & Validation:** Protected routes use `authenticate` + `authorize("admin")` and `validate(zodSchema)`.
4. **Language Resolution:** `resolveLanguage(req)` reads `?lang=` / `?language=` or `X-Language` / `Accept-Language`, defaulting to `en`.
5. **Centralized Error Handling:** `AppError`, Mongoose `ValidationError`/`CastError`, duplicate keys (`11000`), and JWT errors are normalized to `{ success: false, message, errors? }`.
