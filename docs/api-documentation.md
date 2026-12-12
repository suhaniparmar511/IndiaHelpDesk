# API Documentation

**Base URL:** `http://localhost:5000/api`

## Standard Response Format

### Success
```json
{
  "success": true,
  "message": "Services retrieved successfully",
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1
  }
}
```

### Error
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "slug", "message": "Slug must contain lowercase letters, numbers, and hyphens only" }
  ]
}
```

## Language Selection
Pass `?lang=en|hi|gu` (or `X-Language` / `Accept-Language`). Defaults to `en`. Unsupported `?lang=` returns `400`. When a Hindi or Gujarati translation is empty, the API falls back explicitly to `en`.

---

## 1. Health
- **`GET /api/health`** — Public.
  - **Response (`200`):**
    ```json
    {
      "success": true,
      "message": "Health check successful",
      "data": {
        "service": "IndiaHelpDesk API",
        "status": "ok",
        "database": "connected",
        "databaseName": "india_helpdesk",
        "environment": "development",
        "uptimeSeconds": 20,
        "timestamp": "2026-12-11T12:18:50.447Z"
      }
    }
    ```

## 2. Authentication
- **`POST /api/auth/register`** — Public (rate-limited). Always creates `role: "user"`.
  - Body: `{ "name": "Citizen", "email": "user@example.com", "password": "Password123!", "preferredLanguage": "gu" }`
  - Errors: `400` validation, `409` duplicate email.
- **`POST /api/auth/login`** — Public (rate-limited).
  - Body: `{ "email": "user@example.com", "password": "Password123!" }`
  - Returns `{ user, token }`. Errors: `401` invalid credentials, `403` suspended.
- **`POST /api/auth/logout`** — Public. Returns `200`.
- **`GET /api/auth/me`** — Auth required (`Authorization: Bearer <token>`). Errors: `401`.

## 3. Services
- **`GET /api/services`** — Public (optional admin token for `draft`/`archived`).
  - Query: `page`, `limit` (max 50), `q`, `category` (slug or ObjectId), `state`, `serviceType` (`central|state|both`), `featured` (`true`), `status` (admin only), `sort` (`newest|oldest|title_asc|title_desc|featured`), `lang` (`en|hi|gu`).
- **`GET /api/services/featured`** — Public. Query: `limit`, `lang`.
- **`GET /api/services/category/:categorySlug`** — Public.
- **`GET /api/services/id/:id`** — Public. Errors: `400` invalid ID, `404` not found.
- **`GET /api/services/:slug`** — Public. Errors: `404` not found.
- **`POST /api/services`** — Admin (`Bearer <token>`).
  - Request body example:
    ```json
    {
      "title": { "en": "Income Certificate", "hi": "आय प्रमाणपत्र", "gu": "આવકનો દાખલો" },
      "slug": "income-certificate",
      "shortDescription": { "en": "State income proof", "gu": "રાજ્ય આવક પુરાવો" },
      "category": "660000000000000000000001",
      "state": "Gujarat",
      "serviceType": "state",
      "status": "published"
    }
    ```
  - Errors: `400` validation, `401` unauthorized, `403` forbidden, `409` duplicate slug.
- **`PUT /api/services/:id`** — Admin.
- **`PATCH /api/services/:id/status`** — Admin. Body: `{ "status": "draft|published|archived" }`.
- **`PATCH /api/services/:id/verification`** — Admin. Body: `{ "verificationStatus": "unverified|pending|verified|needs_review" }`.
- **`DELETE /api/services/:id`** — Admin.

## 4. Government Schemes
- **`GET /api/schemes`**, **`GET /api/schemes/featured`**, **`GET /api/schemes/category/:categorySlug`**, **`GET /api/schemes/:slug`** — Public.
  - Query: `page`, `limit`, `q`, `category`, `state`, `schemeType` (`central|state|joint`), `featured`, `status` (admin), `sort` (`newest|name_asc|featured`), `lang`.
- **`POST /api/schemes`**, **`PUT /api/schemes/:id`**, **`PATCH /api/schemes/:id/status`**, **`PATCH /api/schemes/:id/verification`**, **`DELETE /api/schemes/:id`** — Admin.

## 5. Categories
- **`GET /api/categories`**, **`GET /api/categories/:slug`** — Public. Query: `lang`, `status` (admin).
- **`POST /api/categories`**, **`PUT /api/categories/:id`**, **`DELETE /api/categories/:id`** — Admin.

## 6. Official Sources
- **`GET /api/sources`**, **`GET /api/sources/:id`** — Public. Query: `page`, `limit`, `verificationStatus`, `state`, `sourceType`.
- **`POST /api/sources`** — Admin. Always initializes `verificationStatus: "unverified"`.
- **`PUT /api/sources/:id`** — Admin.
- **`PATCH /api/sources/:id/verification`** — Admin. Body: `{ "verificationStatus": "verified", "notes": "Checked official portal" }`.
- **`DELETE /api/sources/:id`** — Admin.

## 7. Service Guides
- **`GET /api/guides`**, **`GET /api/guides/service/:serviceId`**, **`GET /api/guides/:slug`** — Public. Query: `page`, `limit`, `language`, `service`, `status` (admin), `lang`.
- **`POST /api/guides`**, **`PUT /api/guides/:id`**, **`DELETE /api/guides/:id`** — Admin.

## 8. Unified Search
- **`GET /api/search?q=<term>`** — Public.
  - Query: `q` (required for results), `state`, `category` (slug or ObjectId), `sort` (`newest|oldest|title_asc|title_desc`), `page`, `limit` (max 50), `lang` (`en|hi|gu`).
  - Searches published Services, Schemes, Categories, and ServiceGuides across multilingual fields, keywords, aliases, tags, and state.

## 9. Admin Dashboard, Admin & User Management, Feedback & Bookmarks
- **`GET /api/admin/dashboard/stats`**, **`GET /api/admin/dashboard/recent-activity`**, **`GET /api/admin/dashboard/content-overview`** — Admin.
- **`GET /api/admin/admins`**, **`POST /api/admin/admins`**, **`DELETE /api/admin/admins/:id`** — Admin.
- **`GET /api/admin/users`**, **`PATCH /api/admin/users/:id/status`** — Admin.
- **`POST /api/feedback`** — Public; **`GET /api/feedback`**, **`PATCH /api/feedback/:id/status`**, **`DELETE /api/feedback/:id`** — Admin.
- **`GET /api/bookmarks`**, **`POST /api/bookmarks`**, **`DELETE /api/bookmarks/:id`** — Authenticated user (strictly owner-scoped).
