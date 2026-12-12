# IndiaHelpDesk – Project Architecture

## 1. Project Overview

**IndiaHelpDesk – Find the Right Government Service** is a centralized government-service discovery platform for Indian citizens. It helps users discover Aadhaar and PAN services, government schemes, certificates, driving licence services, scholarships, education and employment services, health and welfare services, and state-wise government services.

**Scope & Disclaimer:** IndiaHelpDesk provides guidance, document checklists, step-by-step application instructions, eligibility tools, and verified links to official government portals. It does **not** issue government certificates or process official applications.

Initial language support targets **English (`en`)**, **Hindi (`hi`)**, and **Gujarati (`gu`)**.

---

## 2. Technology Stack

### Frontend (`frontend/`)
- **Framework:** Next.js (App Router) + React + TypeScript
- **Styling:** Tailwind CSS (with Manrope headings, Inter body, `#643143` primary, `#643546` secondary, `#FFFFFF` background, `#F8F5F6` surface, `#EADFE3` border, `#292329` text)
- **Icons & Motion:** Lucide React, Framer Motion
- **Forms & Validation:** React Hook Form, `@hookform/resolvers`, Zod
- **Data Fetching:** Axios, TanStack Query (`@tanstack/react-query`)

### Backend (`backend/`)
- **Runtime & Framework:** Node.js, Express.js (JavaScript)
- **Database:** MongoDB Atlas + Mongoose
- **Security & Auth:** JWT (`jsonwebtoken`), `bcryptjs`, Helmet, CORS, Express Rate Limit, Zod validation

### Future AI Integration (`backend/src/ai/`)
- Gemini API (or compatible LLM)
- Retrieval-Augmented Generation (RAG)
- Vector embeddings and retrieval
- Multilingual citizen-friendly explanations

---

## 3. Frontend Architecture

```text
frontend/
├── public/
│   ├── illustrations/   # Brand-matched unDraw SVGs
│   ├── icons/
│   ├── images/
│   └── logo/
└── src/
    ├── app/             # Next.js App Router pages & layouts
    │   ├── services/    # /services and /services/[slug]
    │   ├── schemes/     # /schemes and /schemes/[slug]
    │   ├── categories/  # /categories/[slug]
    │   ├── search/      # /search
    │   ├── assistant/   # /assistant
    │   ├── eligibility/ # /eligibility
    │   ├── about/       # /about
    │   ├── contact/     # /contact
    │   └── admin/       # /admin portal routes
    ├── components/      # Domain-grouped UI components
    ├── hooks/           # Custom React hooks
    ├── lib/             # Shared clients (Axios apiClient, helpers)
    ├── services/        # Frontend API service wrappers
    ├── contexts/        # React context providers
    ├── types/           # TypeScript interfaces/types
    ├── constants/       # Static UI constants
    ├── data/            # Client-side metadata/config
    └── utils/           # Pure utility functions
```

---

## 4. Backend Architecture

```text
backend/
└── src/
    ├── config/          # Environment & MongoDB connection logic
    ├── models/          # Mongoose schemas
    ├── controllers/     # Request handlers
    ├── routes/          # Express route definitions
    ├── services/        # Business logic
    ├── middleware/      # Auth, validation, error handling, 404
    ├── validators/      # Zod request schemas
    ├── utils/           # Shared backend helpers
    ├── modules/         # Feature-sliced modules (services, schemes, etc.)
    ├── ai/              # Reserved for assistant, RAG, embeddings, retrieval, prompts
    ├── seed/            # Database seeding scripts
    ├── constants/       # App constants & enums
    ├── app.js           # Express app setup
    └── server.js        # Entry point & server bootstrap
```

---

## 5. Database Plan

Core Mongoose models located in `backend/src/models/`:
- **Service:** Central/state citizen services with slug, category reference, and official URL.
- **Scheme:** Welfare/scholarship/government schemes with ministry, level, and eligibility metadata.
- **Category:** Top-level service & scheme groupings.
- **ServiceGuide:** Multilingual (`en`, `hi`, `gu`) step-by-step instructions, required documents, fees, and timelines.
- **OfficialSource:** Verified government portal URLs and verification timestamps.
- **User:** Citizen and admin accounts with hashed passwords and preferred language.
- **Bookmark:** User-saved services and schemes.
- **Feedback:** Citizen feedback and issue reports.
- **AdminLog:** Audit trail for administrative changes.

---

## 6. API Architecture

All API endpoints are served under `/api` on `http://localhost:5000` by default:
- `GET /api/health` — Returns server health, environment, database connection state, uptime, and timestamp.
- Future resource namespaces: `/api/services`, `/api/schemes`, `/api/categories`, `/api/search`, `/api/users`, `/api/bookmarks`, `/api/feedback`, `/api/sources`, `/api/admin`, and `/api/assistant`.

Security defaults:
- `helmet()` security headers
- `cors()` restricted to `FRONTEND_URL`
- `express-rate-limit` on `/api`
- Centralized `notFoundHandler` and `errorHandler`

---

## 7. AI / RAG Future Architecture

The `backend/src/ai/` directory is structured for future integration without coupling to current CRUD routes:
- `ai/assistant/` — Orchestration for conversational Q&A
- `ai/rag/` — Context assembly and grounding against verified official sources
- `ai/embeddings/` — Document chunking and embedding generation
- `ai/retrieval/` — Vector/hybrid search over verified service guides and schemes
- `ai/prompts/` — Multilingual (`en`, `hi`, `gu`) system and safety prompts

---

## 8. Environment Setup

### Frontend (`frontend/.env.local`)
Copy `frontend/.env.example`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### Backend (`backend/.env`)
Copy `backend/.env.example`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=<your-mongodb-atlas-connection-string>
JWT_SECRET=<your-strong-jwt-secret>
FRONTEND_URL=http://localhost:3000
```

---

## 9. Local Development Commands

From the repository root:
- `npm run dev` — Run frontend (`:3000`) and backend (`:5000`) concurrently
- `npm run dev:frontend` — Run Next.js dev server only
- `npm run dev:backend` — Run Express dev server (nodemon) only
- `npm run build:frontend` — Build Next.js production bundle
- `npm run start:backend` — Run Express production server
