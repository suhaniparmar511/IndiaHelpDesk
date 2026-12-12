# Backend Testing Guide

## Test Stack
- **Runner:** Node.js built-in test runner (`node --test`)
- **HTTP Assertions:** `supertest`
- **Database:** `mongodb-memory-server` (isolated in-memory MongoDB; never touches production data)

## Running Tests
From `backend/`:
```bash
npm test
```

## Covered Scenarios (`backend/src/tests/api.test.js`)
1. In-memory MongoDB connection
2. `GET /api/health` + CORS headers for `http://localhost:3000`
3. User registration (role forced to `user`), login, and `GET /api/auth/me`
4. Invalid login (`401`)
5. Unauthorized access to protected routes (`401`)
6. Admin role protection (`403` for `user` role)
7. Category CRUD
8. Service CRUD, status/verification updates, and multilingual fallback (`en`/`hi`/`gu`)
9. Scheme CRUD
10. Unified search (`GET /api/search?q=...`)
11. Pagination metadata (`page`, `limit`, `total`, `totalPages`)
12. Feedback submission and admin status updates
13. Bookmark ownership isolation and duplicate prevention (`409`)
14. Admin dashboard statistics from real database counts
15. Zod input validation (`400`) and unsupported language error (`400`)
16. Centralized 404 and invalid ObjectId error handling
