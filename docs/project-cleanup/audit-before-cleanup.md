# IndiaHelpDesk – Project Audit Before Cleanup

Date: 2026-12-26  
Branch: `main`

## 1. Repository Structure Overview

```text
IndiaHelpDesk/
├── frontend/
│   ├── public/ (favicon.png + 8 illustration SVGs)
│   ├── src/
│   │   ├── app/ (49 Next.js App Router routes including /admin/*)
│   │   ├── components/ (admin, assistant, auth, branding, common, eligibility, home, layout, schemes, search, services)
│   │   ├── constants/ (brand.ts, languages.ts)
│   │   ├── contexts/ (AdminAuthContext, AuthModalContext, LanguageContext, ToastContext, UserAuthContext)
│   │   ├── data/
│   │   ├── hooks/ (useAdminCms, useAdminDashboard, useLiveVoiceSearch, usePublicContent)
│   │   ├── lib/ (apiClient.ts, smartAutocorrect.ts)
│   │   ├── locales/ (en.json, hi.json, gu.json, mr.json)
│   │   ├── services/
│   │   └── types/
│   └── package.json
├── backend/
│   ├── src/
│   │   ├── ai/ (assistant, cloudflare, embeddings, prompts, rag, retrieval)
│   │   ├── config/ (cors.js, database.js, env.js)
│   │   ├── constants/
│   │   ├── controllers/ (15 active controllers)
│   │   ├── data/
│   │   ├── middleware/ (auth, errorHandler, notFound, rateLimiters, validate)
│   │   ├── models/ (15 Mongoose models including subSchemas.js)
│   │   ├── routes/ (15 route modules)
│   │   ├── scripts/ (4 audit/backfill/verification scripts)
│   │   ├── seed/ (seedCategories.js, seedDevSample.js)
│   │   ├── services/ (15 active service modules)
│   │   ├── tests/ (5 test files)
│   │   ├── utils/
│   │   └── validators/ (9 Zod validator modules)
│   └── package.json
├── docs/ (48 markdown documents across 15 subfolders + root docs)
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## 2. Cleanup Candidate Audit Table

| File / Folder | Location | Reason | References Found | Decision |
|---|---|---|---|---|
| `docs/cleanup/cleanup-report.md` | Docs | Older cleanup report stored in separate `docs/cleanup/` folder instead of `docs/project-cleanup/` | Historical report only | **Safe to consolidate** into `docs/project-cleanup/initial-cleanup-report.md` |
| `docs/cleanup/` | Docs | Empty directory after moving `cleanup-report.md` | None | **Safe to delete** (empty folder) |
| `frontend/src/app/admin/*/[id]` & `*/[slug]` | Frontend | PowerShell wildcard false-positive during empty-dir check | Active Next.js App Router dynamic routes containing `page.tsx` | **Must preserve** |
| `frontend/src/lib/smartAutocorrect.ts` | Frontend | Flagged as low ref count (1) | Actively imported in `AssistantWorkspaceClient.tsx` | **Must preserve** |
| `frontend/public/illustrations/*.svg` (8 files) | Frontend | Dynamic illustration assets | Referenced dynamically via `IllustrationSlot.tsx` | **Must preserve** |
| `backend/src/scripts/*` (4 files) | Backend | Standalone audit, backfill, and conversational verification scripts | Used manually via Node CLI | **Needs manual review / keep** |
| `backend/src/seed/seedDevSample.js` | Backend | Dev-only sample seeder with production guard | Optional dev tool | **Must preserve** |
| All 15 Mongoose models | Backend | Database schema & collections | Registered/referenced across controllers & services | **Must preserve** |
| All `package.json` dependencies | Root / Frontend / Backend | Checked direct imports, scripts, and runtime configs | All actively used | **Must preserve** (0 unused) |
| Zero-byte files | All | Full scan across `frontend/src`, `backend/src`, `docs` | 0 found | None to delete |

## 3. Git Safety Check
- Active branch: `main`
- Existing uncommitted/untracked user work in `frontend/`, `backend/`, and `docs/` was carefully preserved untouched.
- No `git reset --hard`, `git clean -fd`, or automatic commits were run.
