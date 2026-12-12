# Authentication & Authorization

## Separate MongoDB Collections (`india_helpdesk`)
IndiaHelpDesk enforces strict database-level separation between administrators and registered citizens, with **only two account types** (`admin` and `user`, no `superadmin`):

- **`admins` collection** (`Admin` model — `backend/src/models/Admin.js`):
  - Stores **only** administrator accounts (`_id`, `name`, `email`, `passwordHash`, `status`, `lastLoginAt`, `createdAt`, `updatedAt`).
  - Admin login (`POST /api/auth/admin/login`) and `GET /api/auth/admin/me` query **only** `admins`.
- **`users` collection** (`User` model — `backend/src/models/User.js`):
  - Stores **only** registered citizen accounts (`_id`, `name`, `email`, `passwordHash`, `preferredLanguage`, `status`, `lastLoginAt`, `createdAt`, `updatedAt`).
  - Public registration (`POST /api/auth/user/register`) and login (`POST /api/auth/user/login`) query **only** `users`.

Neither login flow falls back to the other collection.

## Guest vs Registered vs Admin Access
- **Guest users**: Browse services, schemes, guides, categories, search, eligibility checker, and official portal links without registering or logging in. Clicking **Save Bookmark** prompts login at `/login?redirect=...` and returns them to the item afterward.
- **Registered users**: Optional accounts at `/register` and `/login` with personal profile management (`/profile`, `GET/PUT /api/users/profile`), saved bookmarks (`/bookmarks`, `GET/POST/DELETE /api/bookmarks`), and language preference (`en`, `hi`, `gu`).
- **Admin users**: Sign in at `/admin/login` to access `/admin` and `/api/admin/*` CMS & analytics endpoints.

## Separated Authentication Endpoints
- **User APIs**:
  - `POST /api/auth/user/register`
  - `POST /api/auth/user/login`
  - `POST /api/auth/user/logout`
  - `GET /api/auth/user/me` (`authenticateUser`)
  - `GET /api/users/profile` & `PUT /api/users/profile` (`authenticateUser`)
  - `GET /api/bookmarks`, `POST /api/bookmarks`, `DELETE /api/bookmarks/:id` (`authenticateUser`)
- **Admin APIs**:
  - `POST /api/auth/admin/login`
  - `POST /api/auth/admin/logout`
  - `GET /api/auth/admin/me` (`authenticateAdmin`)

## Password Security & JWT
- Passwords are hashed using `bcryptjs` with cost factor `12`.
- `passwordHash` has `select: false` in both `Admin` and `User` schemas and is never returned in API responses.
- JWT payloads include `sub`, `accountType` (`"admin"` or `"user"`), and `role` signed with `JWT_SECRET` (`JWT_EXPIRES_IN`, default `1d`).
- Separate frontend storage keys (`ihd_user_token` and `ihd_admin_token`) keep citizen and admin sessions isolated.
- Login and registration endpoints are protected by `authLimiter` (`express-rate-limit`).

## Admin Creation, Password Reset & Legacy Migration
Run from `backend/`:
```bash
npm run create:admin
npm run reset:admin-password
npm run migrate:admins
```
- `create:admin` creates an admin account strictly in `admins` if none exists.
- `reset:admin-password` updates an existing admin's `passwordHash` in `admins` and logs `RESET_ADMIN_PASSWORD` in `AdminLog`.
- `migrate:admins` safely copies any legacy `role: "admin"` records from `users` into `admins` preserving `_id` and `passwordHash` (non-destructive unless `--confirm-cleanup` is explicitly passed).
