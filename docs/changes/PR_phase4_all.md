# Pull Request: Phase 4 Security Hardening, Workflow Integrity & Closeout (`fix/phase4-closeout` → `main`)

> **Status:** Ready to open manually on GitHub (`gh` CLI is not installed in this environment).  
> **Head branch:** `fix/phase4-closeout` (contains all 18 commits from `fix/security-hardening`, `fix/workflow-integrity`, `fix/phase4-final`, and `fix/phase4-closeout` since `main` `300260e`).  
> **Base branch:** `main` (`300260e`) — untouched locally.

## Manual Steps to Open This PR on GitHub
1. Push the branch from the repo root (do **not** push directly to `main`):
   ```bash
   git push -u origin fix/phase4-closeout
   ```
2. Open `https://github.com/AbdullahI-666/clearflow/compare/main...fix/phase4-closeout?expand=1` in your browser.
3. Paste the title: `Phase 4: security hardening, workflow integrity, AI wiring, OpenAPI & evidence closeout`
4. Copy the body below into the PR description and click **Create pull request** (leave unmerged until reviewed).

---

## Summary by Defect (`DEF-01`–`DEF-21`)

### Original Audit Defects (`DEF-01`–`DEF-13`) — All Fixed
| ID | Summary | Fix Commit |
|---|---|---|
| DEF-01 | Removed all hardcoded master password bypasses (`auth.service.ts`) and replaced admin delete password check with `bcrypt.compare` (`user.controller.ts`) | `6d8fdd5`, `bdd71e2` |
| DEF-02 | Enabled `generalLimiter` and `authLimiter` (removed `skip: () => true`; disabled only when `NODE_ENV=test`) | `6d8fdd5` |
| DEF-03 | Added 15-minute lockout on 5th failed login attempt (`401,401,401,401,429,429`) | `6d8fdd5` |
| DEF-04 | Added forward-only work-order status state machine (`Closed → Open` and skips return `409`) | `d9f38bd`, `d696ff0` |
| DEF-05 | Closed work orders reject new chat messages (`403`); history reads remain `200` | `d9f38bd` |
| DEF-06 | Wired Express `POST /api/ai/verify` and `GET /api/analytics/predict` to Flask with 5s timeout, `source: "flask" \| "fallback"`, and safe fallback | `d9f38bd`, `04dd8b6` |
| DEF-07 | Closing a work order auto-creates a PKR invoice (`GET /reports/:id/invoice` returns JSON and `%PDF`) | `d9f38bd` |
| DEF-08 | Removed invented ISO 9001, NTN, PRA, Meezan Bank, and Treasury claims from PDF templates | `c6fe46d` |
| DEF-09 | Corrected `$/kg` comment in `ai.service.ts` to `PKR/kg` | `c6fe46d` |
| DEF-10 | Replaced wildcard CORS `*` default with explicit allow-list (`NETLIFY_URL`, `CORS_ORIGIN`, localhost dev origins) | `6d8fdd5` |
| DEF-11 | Server exits with code 1 outside `NODE_ENV=test` if `JWT_SECRET` is unset or uses the old fallback | `6d8fdd5` |
| DEF-12 | Unified `WORK_ORDER_STATUSES` (7 statuses) across API validator, `schema.sql`, and migration `004_work_order_statuses.sql` | `d9f38bd` |
| DEF-13 | Cross-platform root `scripts/run_tests.mjs` (`npm test`) and deleted 6 broken legacy `server/test_*.cjs` scripts | `3d59172` |

### Closeout Findings (`DEF-14`–`DEF-21`)
| ID | Summary | Status & Commit |
|---|---|---|
| DEF-14 | `POST /work-orders/:id/reject` closed the client's order (`Closed`) instead of returning it to `Open`, clearing assignment, excluding the declining team, and notifying Client & Admin | **Fixed** (`245a708`) |
| DEF-15 | Express vision fallback auto-passed unreadable/unfetchable photos instead of returning `Flagged` | **Fixed** (`0ce2ae0`) |
| DEF-16 | Workload forecast dropped to 7-day baseline in memory mode (preventing Flask `forecaster_v1`); `runAdminInspection` still wrote `'Completed'` instead of `'Closed'` | **Fixed** (`7a5168c`) |
| DEF-17 | `workOrder.service.ts` `create()` never invoked `autoAssign()`, and `assignment.service.ts` ignored `inMemoryTeams` (`averageRating` defaulted to `0.0`) | **Fixed** (`22b0e31`) |
| DEF-18 | `/api-docs` rendered `"No operations defined in spec!"`; added static OpenAPI 3.0.0 spec covering **63 paths / 69 operations** out of **145** route handlers (`47.6%`) | **Partially Fixed** (`e4e6ea7`) |
| DEF-19 | `client/src/app/router.tsx` redirects `/analytics` and `/admin/analytics` to `/dashboard`, leaving `AnalyticsDashboard.tsx` and `PredictiveDemandChart.tsx` unmounted (and `PredictiveDemandChart.tsx:312` hardcodes `Forecaster v1.2 Active`) | **Open** (documented in `new_findings.md`) |
| DEF-20 | `assignment.service.ts:188` DB `override` SQL updates `team_id` without setting `status='Assigned'` (memory updated without `persistWorkOrders()`), causing list/detail drift surfaced in `admin_04_assignment_override.png` | **Open** (documented in `new_findings.md`) |
| DEF-21 | Work order `#0029` submitted with `categoryId: "E-Waste Recycling"` displayed as `"Cleaning"` in `admin_04_assignment_override.png` and `client_06_report_rating_confirm.png` | **Open** (documented in `new_findings.md`) |

Additional Phase 4 work included in this PR:
- **T1 (`bdd71e2`):** Scrubbed removed master passwords from the working tree (`0` leaks remaining) and added `.env.demo.example`.
- **T3 (`e721197`):** Fixed `375×812` mobile horizontal overflow across 9/9 pages (`evidence/phase4_final/mobile_overflow.csv`).
- **T5 (`df12b1c`):** Generated ERD, class diagram, and data dictionary from `schema.sql` (**18 tables, 255 columns, 32 foreign keys**) in `docs/db/`.
- **G5 (`0b0073e`):** Added synthetic before/after PNG fixtures in `ai-service/tests/fixtures/` and 3-case TC-08 verification (`Pass` / `Fail` duplicate / `Flagged` unreachable).
- **G7 (`d3c62fe`):** Updated and visually inspected screenshots in `evidence/screenshots/` (incl. `swagger_api_docs.png`, `field_06_decline_job.png`, `admin_07_order_reassigned.png`, `analytics_forecast_flask.png`).

## Tests: Before vs After
> Lint (`oxlint`) is **not** a test and is reported separately.

| Suite | Before (`main` / early Phase 4) | After (`fix/phase4-closeout`) |
|---|---|---|
| Server Vitest | 16 tests (pre-A1/A2; legacy `npm test` failed on Windows) | **37 passed / 0 failed** (6 test files) |
| AI Service pytest (`.venv`) | 10 tests (pre-G5 fixtures) | **11 passed / 0 failed** |
| Total Automated Tests | — | **48 passed / 0 failed** |
| Client Lint (`oxlint`, separate) | — | **0 errors, 631 warnings** (135 files) |
| Live API Verification (`npm run verify:phase4`) | 12–16 Pass; TC-05/08/16 incomplete or missing | **17 Pass / 0 Fail / 3 browser-only Not verified** |

## Config / Environment Changes (Names Only — No Values)
- **Required on startup outside `NODE_ENV=test`:** `JWT_SECRET` (server exits with code `1` if missing or set to the old fallback).
- **CORS:** `NETLIFY_URL`, `CORS_ORIGIN` (comma-separated exact origins, no trailing slash, never `*`).
- **Rate limiting (optional tuning):** `RATE_LIMIT_GENERAL_WINDOW_MS`, `RATE_LIMIT_GENERAL_MAX`, `RATE_LIMIT_AUTH_WINDOW_MS`, `RATE_LIMIT_AUTH_MAX`.
- **AI microservice:** `AI_SERVICE_URL` (defaults to `http://localhost:5001`).
- **Email / scheduler toggles:** `EMAIL_ENABLED`, `SCHEDULER_ENABLED`.
- **Demo/verification scripts:** See `.env.demo.example` (`CLEARFLOW_API_URL`, `CLEARFLOW_CLIENT_URL`, `AI_SERVICE_URL`, `DEMO_ADMIN_TOKEN` or `DEMO_ADMIN_EMAIL`/`DEMO_ADMIN_PASSWORD`).

## SQL Migration Included
- `server/src/config/migrations/004_work_order_statuses.sql`: Drops the legacy `work_orders` status `CHECK` constraint and replaces it with `CHECK (status IN ('Open','Assigned','InProgress','PendingReview','Closed','Flagged','Cancelled'))`.
- See [DEPLOY_PHASE4.md](../DEPLOY_PHASE4.md) for click-by-click Supabase instructions and rollback.

## Risks & Notes
- **Breaking if misconfigured:** Render **must** have a strong `JWT_SECRET` and exact `NETLIFY_URL` / `CORS_ORIGIN` configured before deploying this branch, otherwise the server will exit on startup or block browser requests from Netlify.
- **Historical secrets:** 22 older files in git history still contain the removed master passwords; see [SECURITY_NOTES.md](../SECURITY_NOTES.md) for rotation and optional `git filter-repo` guidance (history was **not** rewritten).
- **Open UI/DB findings:** `DEF-19`, `DEF-20`, and `DEF-21` remain open for a follow-up PR; `swagger_api_docs.png` covers `69/145` handlers (`47.6%`).
- **Story points:** `PB-40 = 8` and `PB-41 = 13` in `README.md` were proposed by Antigravity and are **not confirmed by the team**.
