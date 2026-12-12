# Environment Setup

## Backend (`backend/.env`)
Copy `backend/.env.example` to `backend/.env` and configure:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/indiahelpdesk?retryWrites=true&w=majority
JWT_SECRET=<generate-a-long-random-secret>
JWT_EXPIRES_IN=1d
FRONTEND_URL=http://localhost:3000
```

## Frontend (`frontend/.env.local`)
Copy `frontend/.env.example` to `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

## Running Locally
From the root directory (`IndiaHelpDesk/`):
- `npm run dev` — Starts both frontend (`:3000`) and backend (`:5000`)
- `npm run dev:backend` — Starts backend only
- `npm run start:backend` — Starts backend in production mode

## Frontend Axios Integration
Use `frontend/src/lib/apiClient.ts` (`baseURL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"`). Pass `?lang=${language}` or `X-Language: ${language}` on requests to receive localized responses.
