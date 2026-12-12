# IndiaHelpDesk – Database & Official Data Audit (`Phases 1 & 5`)

**Database:** `india_helpdesk` (MongoDB Atlas)  
**Audit Mode:** Strictly read-only inspection on Atlas + isolated `MongoMemoryServer` for write/CRUD integration tests.

## 1. Connectivity & Collections
- **Atlas Connection:** Connected cleanly to `india_helpdesk`.
- **Verified Collections (13):** `adminlogs` (4), `admins` (1), `aiconfigs` (1), `bookmarks` (0), `categories` (20), `chatconversations` (0), `feedbacks` (0), `knowledgedocuments` (52), `officialsources` (54), `schemes` (23), `serviceguides`, `services` (29), `users` (1).

## 2. Schema, Integrity & Auth Separation Checks
- **Duplicate Slugs:** `0` across `services` and `schemes`.
- **Orphaned References:** `0` orphaned category or official source references in `services` and `schemes`; `0` orphaned `bookmarks`.
- **Password Hashes:** `0` invalid hashes in `admins` or `users` (all start with `$2`).
- **Collection Separation Observation:** `crossCollectionEmailOverlap: 1` (the single legacy document in `users` shares an email with the single document in `admins`). Runtime auth queries `admins` and `users` independently and never falls back across collections. No records were modified or deleted.
- **Knowledge Index Parity:** `52` `knowledgedocuments` match `29` published services + `23` published schemes (`1:1`).

## 3. Official Government Data Quality (Phase 5)
| Collection | Total | Published | Verified | Pending | Unverified | Needs Review | Missing HI/GU | Missing Official URL | Missing `officialSources` Ref |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Services | 29 | 29 | 0 | 17 | 8 | 4 | 0 | 0 | 2 |
| Schemes | 23 | 23 | 0 | 10 | 8 | 5 | 0 | 0 | 4 |
| Official Sources | 54 | — | 0 | 41 | 0 | 13 | — | 0 | — |
| Categories | 20 | — | — | — | — | — | 0 | — | — |

### Findings & Limitations
- **Manual Verification Required:** All 52 services/schemes and 54 official sources currently have `verified = 0` (`pending` / `unverified` / `needs_review`) because automated verification is intentionally disallowed. Live external government portal HTTP checks were not performed in bulk; an admin must review and verify official sources via `/admin/sources` before marking records `verified`.
- **Missing Source References:** `2` services and `4` schemes have `officialApplicationUrl` populated but an empty `officialSources` array (`[]`).
