# IndiaHelpDesk – Functional, Auth, CMS & Frontend Testing (`Phases 2, 3, 4, 6, 7`)

## 1. Automated Backend Integration Suite (`npm --prefix backend test`)
- **Result:** **17 / 17 passed** (`0` failed, `0` skipped) across `api.test.js` (13 tests) and `ai.test.js` (4 tests) using isolated `MongoMemoryServer`.
- **Admin Authentication & RBAC (Phase 2):**
  - Admin login against `admins` collection, invalid password/email rejection, expired token (`401`), disabled account (`403`), and citizen RBAC rejection (`403`) on admin endpoints verified.
  - Cross-collection isolation verified: admin accounts cannot authenticate as normal users and vice-versa.
- **User Auth, Guest Access & Bookmarks (Phase 3):**
  - User registration always forces `role = "user"` in `users`.
  - Profile view/update, preferred language persistence, bookmark creation, duplicate bookmark prevention, and strict ownership enforcement verified.
- **CMS Lifecycle & Public Sync (Phase 4):**
  - Category, Official Source (manual admin verification only), Service, Scheme, ServiceGuide, Unified Search (`q`, `category`, `state`, `sort`, `page`, `lang`), Feedback, and Admin Dashboard analytics endpoints all tested and passing.
  - Multilingual fallback (`en` / `hi` / `gu`) verified.

## 2. Live Server & Frontend Route Probes
- **Live Backend (`http://localhost:5000`):**
  - `GET /api/health` -> `200 OK` (`india_helpdesk` connected)
  - `GET /api/services?limit=10` -> `200 OK`
  - `GET /api/schemes?limit=10` -> `200 OK`
  - `GET /api/categories` -> `200 OK`
  - `GET /api/search?q=income` -> `200 OK`
- **Live Frontend (`http://localhost:3000`):**
  - `GET /`, `/services`, `/schemes`, `/assistant`, `/robots.txt`, `/sitemap.xml` -> all returned `200 OK`.
- **i18n Audit (`npm --prefix frontend run i18n:audit`):**
  - `414/414` keys present in `en`, `hi`, and `gu` (`0` missing keys).

## 3. Blocked / Not Run Tests
- **Interactive Browser Automation (Phase 6, 7, 10 UI):** Blocked because Chrome DevTools remote debugging was not active (`DevToolsActivePort` missing). Live visual DOM interaction, console error capture in Chrome, and `360px`/`768px`/`1440px` viewport overflow checks must be verified manually or with Chrome remote debugging enabled.
