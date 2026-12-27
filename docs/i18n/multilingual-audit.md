# IndiaHelpDesk – Multilingual Audit Report

## 1. Live UI Dictionary Audit (`frontend/src/locales/`)
| Locale | Present Keys | Missing Keys | Empty Keys |
|---|---|---|---|
| English (`en`) | 502 / 502 | 0 | 0 |
| Gujarati (`gu`) | 502 / 502 | 0 | 0 |
| Hindi (`hi`) | 502 / 502 | 0 | 0 |
| Marathi (`mr`) | 502 / 502 | 0 | 0 |

## 2. Live MongoDB Database Audit (`india_helpdesk`)
- **Services (`53` published):**
  - `whoCanApply`: `en` 53/53, `hi` 53/53, `gu` 53/53, `mr` 0/53 (flagged for human Marathi review).
  - `faqs`: `en` 53/53, `hi` 53/53, `gu` 53/53, `mr` 0/53 (flagged for human Marathi review).
  - `eligibility`: `en` 53/53, `hi` 53/53, `gu` 53/53, `mr` 0/53 (flagged for human Marathi review).
- **Schemes (`23` published):**
  - `name` / `title`: `en` 23/23, `hi` 23/23, `gu` 23/23, `mr` 0/23 (flagged for human Marathi review).

## 3. Hard Policy Check
- Exactly **4** languages are supported across the platform: `en`, `gu`, `hi`, `mr`.
- Default language for first-time visitors: **English (`en`)**.
- English text is never silently copied into Marathi database fields to fake completeness.
