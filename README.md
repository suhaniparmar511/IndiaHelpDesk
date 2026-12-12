# IndiaHelpDesk – Find the Right Government Service

A centralized government-service discovery platform for Indian citizens providing step-by-step guides, document checklists, eligibility tools, and verified links to official government portals.

> **Disclaimer:** IndiaHelpDesk provides guidance and links to official government websites. It does not issue government certificates or process official applications.

## Repository Structure

```text
india-helpdesk/
├── frontend/       # Next.js (App Router, TypeScript, Tailwind CSS)
├── backend/        # Node.js + Express.js + Mongoose API
├── docs/           # Architecture and technical documentation
├── package.json    # Root workspace scripts
└── README.md
```

## Prerequisites

- Node.js `v20.19+` or `v22+`
- npm `10+`
- MongoDB Atlas connection string (for database features)

## Environment Setup

1. **Frontend:** Copy `frontend/.env.example` to `frontend/.env.local` and verify:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000/api
   ```

2. **Backend:** Copy `backend/.env.example` to `backend/.env` and fill in your credentials:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=
   JWT_SECRET=
   FRONTEND_URL=http://localhost:3000
   ```

## Running Locally

Run both frontend (`http://localhost:3000`) and backend (`http://localhost:5000`) together:

```bash
npm run dev
```

Or run them individually:

```bash
npm run dev:frontend
npm run dev:backend
```

## Health Check

Verify the backend is running:

```text
GET http://localhost:5000/api/health
```

## Documentation

See [docs/PROJECT_ARCHITECTURE.md](docs/PROJECT_ARCHITECTURE.md) for full architecture, database plan, API design, and future AI/RAG structure.
