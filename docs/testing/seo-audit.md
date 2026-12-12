# IndiaHelpDesk – SEO & Discoverability Audit (`Phase 11`)

## 1. Findings & Fixes Applied
- **`metadataBase` added** to `frontend/src/app/layout.tsx` (`new URL("https://indiahelpdesk.in")`) so canonical URLs and Open Graph metadata resolve cleanly.
- **`robots.txt` hardened** in `frontend/src/app/robots.ts`: disallowed `/admin/`, `/profile`, `/bookmarks`, `/login`, and `/register` while allowing public discovery routes and linking `https://indiahelpdesk.in/sitemap.xml`.
- **Canonical URLs added** to dynamic `generateMetadata` in `frontend/src/app/services/[slug]/page.tsx` and `frontend/src/app/schemes/[slug]/page.tsx`.
- **Admin Noindex Verified:** `frontend/src/app/admin/layout.tsx` sets `robots: { index: false, follow: false }`.

## 2. Dynamic Sitemap & Robots Probes
- `GET /robots.txt` -> `200 OK`
- `GET /sitemap.xml` -> `200 OK` (`10,814 B`), dynamically fetches published services, schemes, and categories from `/api`. Draft and archived records are excluded.
