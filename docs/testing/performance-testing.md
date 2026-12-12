# IndiaHelpDesk – Performance & Responsiveness Report (`Phase 10`)

## 1. Live Backend & Frontend Endpoint Latency (Local Dev + MongoDB Atlas)
Measured via `live_probe.js` against `http://localhost:5000` and `http://localhost:3000`:

| Endpoint | Status | Latency | Payload Size |
|---|---|---:|---:|
| `GET /api/health` | `200` | `92 ms` | `248 B` |
| `GET /api/categories` | `200` | `88 ms` | `9,062 B` |
| `GET /api/search?q=income` | `200` | `309 ms` | `16,024 B` |
| `GET /api/services?limit=10` | `200` | `486 ms` | `22,398 B` |
| `GET /api/schemes?limit=10` | `200` | `519 ms` | `21,006 B` |
| `POST /api/ai/chat` (EN) | `200` | `1,157 ms` | `2,811 B` |
| `POST /api/ai/chat` (GU) | `200` | `806 ms` | `3,249 B` |
| `GET /` (Next.js dev) | `200` | `643 ms` | `80,951 B` |
| `GET /services` (Next.js dev) | `200` | `424 ms` | `39,542 B` |
| `GET /schemes` (Next.js dev) | `200` | `1,718 ms` | `37,525 B` |
| `GET /assistant` (Next.js dev) | `200` | `474 ms` | `34,126 B` |

## 2. Limitations
- Core Web Vitals (LCP, CLS, INP) and Lighthouse audits in Chrome DevTools were **blocked** because Chrome remote debugging was not active (`DevToolsActivePort` missing).
- Responsive layout checks (`360px`, `390px`, `768px`, `1024px`, `1440px`) could not be executed in a live browser during this run and should be verified manually in Chrome DevTools.
