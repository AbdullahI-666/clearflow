# ClearFlow Phase 4 (Complete System) — Verified Evidence Package

**Repository:** `C:\Users\ikram\.gemini\antigravity\scratch\clearflow` (`https://github.com/AbdullahI-666/clearflow`)  
**Audit Commit (`HEAD` on `main`):** `300260e` (`2026-12-14 11:32:39 +0500`)  
**Phase 3 Baseline Commit:** `99f306e` (`2026-11-30`) — verified ancestor of `HEAD` (`git merge-base --is-ancestor 99f306e HEAD` exited `0` / `True`).  
**CSV Deliverables in `docs/phase4/`:**
- `commits_by_sprint.csv`
- `test_results.csv`
- `defects.csv`
- `feature_status.csv`
- `objectives_status.csv`

---

## SECTION 1: Repository and Git Facts

1. **Commit Counts & Authors (`git shortlog -sne --all`, `git log --all`):**
   - **Total commits:** **35** (vs. 19 at Phase 3 baseline `99f306e`).
   - **Per author:**
     - Abdullah Ikram: **24** commits
     - Ahsan Khalid: **11** commits
   - **Commits by date:** `2026-09-14`: 2 | `2026-10-19`: 1 | `2026-10-26`: 3 | `2026-10-28`: 1 | `2026-11-02`: 1 | `2026-11-24`: 11 | `2026-12-12`: 9 | `2026-12-13`: 6 | `2026-12-14`: 1.
   - **Diff since Phase 3 (`git diff --stat 99f306e..HEAD`):** `48 files changed, 3354 insertions(+), 303 deletions(-)`.
   - **Ancestor check:** `99f306e` is an ancestor of `HEAD` (`True`).
2. **Sprint Mapping:** Recorded in `docs/phase4/commits_by_sprint.csv` (35 commits mapped across Sprint 1–8, Sprint 9: 16–29 Oct, Sprint 10: 30 Oct–12 Nov, Sprint 11: 13–30 Nov, Sprint 12: 1 Dec onward).
3. **Branches & Pull Requests:**
   - **Local & Remote Branches (`git branch -a`):**
     - `main` (`300260e`) / `remotes/origin/main` / `remotes/origin/HEAD -> origin/main`
     - `feature/PB-40-notifications-fix` (`c6835eb`) / `remotes/origin/feature/PB-40-notifications-fix`
     - `feature/PB-41-fieldteam-approval` (`8eaf0d1`) / `remotes/origin/feature/PB-41-fieldteam-approval`
     - `feature/ai-classifier` (`31700ed`) / `remotes/origin/feature/ai-classifier`
   - **Pull Requests (`gh pr list --state all --limit 100`):** `NOT VERIFIED` (`gh` CLI is not installed in this environment). Local PR documentation exists in `docs/changes/PB-40.md` and `docs/changes/PB-41.md`.
4. **Project Summary Dates:**
   - **First commit:** `a58ae6f | 2026-09-14 17:27:10 +0500 | Abdullah Ikram | Initial commit - ClearFlow FMS Unified Monorepo`
   - **Last commit:** `300260e | 2026-12-14 11:32:39 +0500 | Abdullah Ikram | fix(tracking): wire My Location button and mount effect to live geolocation`

---

## SECTION 2: Backlog Status, Item by Item (PB-23 to PB-39)

| ID | Backlog Item | Status | Evidence & What Is Missing |
|---|---|---|---|
| PB-23 | Validated status transitions | **Not done** | Live API `TC-11` (`PATCH /api/work-orders/:id/status`) transitioned `Closed` -> `Open` with HTTP `200` (`illegalReopenOrderStatus: "Open"`). |
| PB-24 | Chat read-only after closure | **Not done** | Live API `TC-12` (`POST /api/chat/WO-2026-0011` after `Closed`) returned HTTP `201` (`chatSaved: true`). |
| PB-25 | E-mail on order events (in-app done) | **Partly done** | In-app notifications & PB-40 (`notifications.test.ts`, 10/10 passed) + `EMAIL_ENABLED` exist; event-level email delivery to live inbox is `NOT VERIFIED` in local demo. |
| PB-26 | Restrict CORS, require JWT secret | **Partly done** | `server/src/config/env.ts:5-8` enforces `JWT_SECRET` when `NODE_ENV === 'production'`, but falls back to `'<removed-jwt-fallback>'` (`:12`) in non-prod. `server/src/app.ts:43` still uses `cors({ origin: ENV.CORS_ORIGIN || '*' })`. |
| PB-27 | CI fails on test failure | **Done** | `.yml` workflows fail on exit code 1 (observed in user's `ci-backend.yml` run failing with exit code 1 on `notifications.test.ts` / `fieldTeamRegistration.test.ts` under older Node without WebSocket). |
| PB-28 | Trained classifier (campus test open) | **Partly done** | `ai-service/models/classifier_v1.json` trained on 449 images (`98.53%` test accuracy on 68 held-out images); campus field test & Express wiring remain open. |
| PB-29 | Forecaster trained but not connected | **Partly done** | `ai-service/models/forecaster_v1.json` trained on 698 NYC 311 proxy days (beats baseline by `39.67%` MAE) and `/predict` works on `:5001`, but Express `/api/analytics/predict` uses its own internal linear regression (`slope`, `intercept`). |
| PB-30 | Truthful PDFs and currency | **Not done** | `server/src/services/pdf.service.ts` still embeds static `ISO 9001`, `NTN: 8492015-7`, `PRA Reg: LHR-92014`, `Meezan Bank Limited`, and `ClearFlow Treasury (Lahore Hub)` (no SHA-256). Currency is `PKR` in `schema.sql:205,389` and `pdf.service.ts:354-399,513`, while `ai.service.ts:13` comment still says `($/kg)`. |
| PB-31 | Invoice on close and PDF retry | **Not done** | Live API `TC-14`: closing `WO-2026-0011` did not create an invoice (`GET /reports/WO-2026-0011/invoice?format=json` returned `404`, `GET /invoices` returned `0`). No PDF retry queue exists. |
| PB-32 | Integration tests in CI | **Partly done** | Legacy `server/test_*.cjs` scripts exist, but fail auth against emptied `DEMO_USERS` (from `65e84a2`) and are not reliably gated in CI. |
| PB-33 | README, demo data, screenshots | **Partly done** | `README.md` exists (383 lines); browser screenshots in `docs/phase4/` are `NOT VERIFIED` in this headless sandbox. |
| PB-34 | Remove hard-coded master passwords & add rate limiting | **Not done** | Hardcoded master passwords (`'removed master password'`, `'removed master password'`, `'removed master password'`, `'removed master password'`, `'removed master password'`) remain in `server/src/services/auth.service.ts:1056,1136,1201`. `generalLimiter` & `authLimiter` have `skip: () => true` (`server/src/middleware/rateLimiter.middleware.ts:13,22`); only `registerLimiter` (`:31`) is active outside `NODE_ENV=test`. |
| PB-35 | Connect Express to Flask AI service | **Not done** | `AI_SERVICE_URL` is only declared in `server/src/config/env.ts:19` and never imported/called by Express services. |
| PB-36 | One work-order status list | **Not done** | API `workOrder.validator.ts` permits 12 status strings while `server/src/config/schema.sql` `CHECK` constraint allows only 6 (`'Open','Assigned','InProgress','PendingReview','Closed','Flagged'`). |
| PB-37 | Stories & tests for added features | **Partly done** | PB-40 & PB-41 have unit tests (`notifications.test.ts` 10, `fieldTeamRegistration.test.ts` 6) and docs (`docs/changes/PB-40.md`, `PB-41.md`); marketplace/wallet flows lack dedicated unit tests. |
| PB-38 | Diagrams from `schema.sql` | **Partly done** | `server/src/config/schema.sql` contains 18 `CREATE TABLE` definitions; rendered Phase 4 ERD diagrams are not committed in repo. |
| PB-39 | Fix root `npm test` on Windows | **Not done** | Root `package.json:11` (`"test": "npm --prefix server run test && python -m pytest ai-service/tests"`) failed on global Python 3.14.7 with `ModuleNotFoundError: No module named 'joblib'` (`exit 1`) because it invokes `python` instead of `ai-service/.venv`. |

**Direct Yes/No Verification Checklist:**
- **Hard-coded master passwords still in code?** **Yes** (`server/src/services/auth.service.ts:1056,1136,1201`).
- **Rate limiting present on login and sensitive endpoints?** **No** on login/general (`skip: () => true` at `rateLimiter.middleware.ts:13,22`); **Yes** on `/auth/register` outside `NODE_ENV=test` (`:31`).
- **Does Express call the Flask AI service anywhere?** **No** (`AI_SERVICE_URL` only appears in `server/src/config/env.ts:19`).
- **Are work order status transitions validated (can Closed go back to Open)?** **No** (`Closed` -> `Open` returned HTTP `200` in `TC-11`); API accepts **12** statuses vs **6** in `schema.sql`.
- **Is chat blocked after a work order is Closed?** **No** (`POST /api/chat/WO-2026-0011` returned HTTP `201` in `TC-12`).
- **Is a JWT secret required at start-up, and is CORS restricted?** **Only in production** for JWT (`env.ts:5-8`; fallback `'<removed-jwt-fallback>'` at `:12`); CORS defaults to `'*'` (`app.ts:43`).
- **Do PDFs still contain unsupported claims?** **Yes** (`ISO 9001`, `NTN: 8492015-7`, `PRA Reg: LHR-92014`, `Meezan Bank Limited`, `ClearFlow Treasury` in `pdf.service.ts`; no SHA-256).
- **Is currency PKR or USD?** **PKR** in `schema.sql:205,389` and `pdf.service.ts:354-399,513`; `ai.service.ts:13` comment still says `($/kg)`.
- **Is an invoice created automatically when a paid order closes / is there PDF retry?** **No** and **No** (`TC-14` returned `404 Invoice not found`).

---

## SECTION 3: Automated Tests — Real Results

Full breakdown is saved in `docs/phase4/test_results.csv`.

1. **Server Unit Tests (`cd server && npm test`):**
   - Framework: `vitest/3.2.7` on `node-v24.21.0`.
   - Result: **4 files passed, 23 tests passed, 0 failed, 0 skipped** (`21.69s`).
   - Files: `haversine.test.ts` (2), `vision.test.ts` (5), `notifications.test.ts` (10), `fieldTeamRegistration.test.ts` (6).
2. **AI Service Unit Tests (`ai-service\.venv\Scripts\python.exe -m pytest -v ai-service/tests/`):**
   - Framework: `pytest-9.1.1` on Python `3.11.9` (`.venv`).
   - Result: **10 passed, 0 failed** (`34.16s`).
3. **Root `npm test` (`package.json:11`):**
   - Server Vitest passed (23/23), then `python -m pytest ai-service/tests` failed on global Python `3.14.7` with `ModuleNotFoundError: No module named 'joblib'` (exit code `1`, environment mismatch — global Python lacks `.venv` packages).
4. **Client Unit Tests:** `0 tests` (`client/package.json` has scripts `dev`, `build`, `lint`, `preview`; no `test`/Vitest).
5. **Legacy Integration Scripts (`server/test_*.cjs` against `http://localhost:3000`):**
   - `test_auth_f01_f05.cjs`: exited `0`, printed `100%` pass banner despite Demo Roles returning `Admin 403 / Client 404 / FieldTeam 404` and Forgot Password returning `404`.
   - `test_client_f06_f11.cjs`: exited `0` (unhandled `TypeError` on `undefined._id`), `Client Token Acquired: false`, `F-06 Failed (401)`.
   - `test_fieldteam_f12_f18.cjs`: exited `0`, printed `100%` pass banner despite `F-16`, `F-17`, `F-18` failing with `401`.
   - `test_admin_f19_f28.cjs`: exited `1` (`403 Maximum 2 administrator accounts already registered in ClearFlow`).
   - `test_ai_f29_f33.cjs`: exited `1` (`Auth failed: Could not acquire tokens`).
   - `test_realtime_pdf_security_f34_f39.cjs`: exited `1` (`Auth failed`).
   - *Integration sequence:* The scripts exercise `Auth -> Client Requests -> Field Team Execution/GPS -> Admin Oversight -> AI/PDF -> Chat/Security`, but all fail token acquisition because `DEMO_USERS` was emptied in commit `65e84a2`.

---

## SECTION 4: Manual / End-to-End Test Cases on the Running System

> **Browser Screenshot Note:** Headless Chrome (`chrome.exe` -> `The request is not supported`) and headless Edge (`msedge.exe --headless=new --screenshot` exited `0` without writing a PNG) could not render GUI screenshots in this sandbox. Therefore all UI/browser visual checks (`screens/` and `testcases/*.png`) are **`NOT VERIFIED`**. All functional API flows below were executed directly against live Express (`:3000`) and Flask (`:5001`).

| ID | Description | Result | Observed Evidence & Timings |
|---|---|---|---|
| TC-01 | Register Client, verify email, login 2FA, verify CNIC | **Pass** | `POST /auth/register` (`201`), `POST /auth/verify-code` (`200`), 2FA login (`200`, JWT returned), `POST /users/verify-identity` (`200`). Pending FieldTeam registration returned `201` (`state: "pending"`) and login while pending was blocked with `403`. |
| TC-02 | Login wrong password & lockout | **Fail** | 6 consecutive wrong passwords for in-memory user all returned `401` (`"Invalid email, username, or password."`); `429` lockout never triggered. |
| TC-03 | RBAC enforcement | **Pass** | Client calling `/admin/field-team-registrations`, `/analytics`, and `POST /teams` all returned `403 Forbidden`. |
| TC-04 | Submit Cleaning & E-Waste requests | **Pass** | `WO-2026-0011` (Cleaning, `201`) and `WO-2026-0012` (E-Waste `45 kg`, `201`) created. |
| TC-05 | Auto team assignment | **Partly Pass** | Creation + assignment check completed in **`13 ms`** (SRS target `<= 2 s`); order stayed `Open` with no seeded active team. |
| TC-06 | Admin override assignment | **NOT VERIFIED** | Not executed in live script (endpoint exists at `workOrder.routes.ts:22`). |
| TC-07 | Before & after photo upload | **NOT VERIFIED** | Not executed via multipart upload in live script (routes at `workOrder.routes.ts:23-24`). |
| TC-08 | Flask `/verify` AI classification | **Pass** | Distinct dirty->clean 128x128 PNGs: **`Pass`** (`cleanProbability: 0.9748`, `changeScore: 0.6715`, `duplicate: false`, `383 ms`). Identical pair: **`Fail`** (`duplicate: true`, `changeScore: 0.0`, `51 ms`). Unreachable URL: **`Flagged`** (`2037 ms`). **Held-out test set (`classifier_v1.json`, `threshold_0.75`, 68 images):** accuracy **`98.53%`**, precision **`100.0%`**, recall **`96.97%`**, F1 **`98.46%`** (meets SRS >= 85% target). |
| TC-09 / TC-10 | GPS live map & 30s interval | **NOT VERIFIED** | `GET /api/tracking/active` returned `200` (`success: true`); live browser map & 30s interval are `NOT VERIFIED`. |
| TC-11 | Illegal status transition (`Closed -> Open`) | **Fail** | `PATCH /work-orders/:id/status` with `Closed` (`200`) followed by `Open` returned **`200`** (`illegalReopenOrderStatus: "Open"`). |
| TC-12 | Chat after `Closed` | **Fail** | `POST /api/chat/WO-2026-0011` on Closed order returned **`201`** (`chatSaved: true`). |
| TC-13 | PDF completion report | **Pass** | `GET /api/reports/WO-2026-0011/pdf` returned `200`, `6351` bytes, valid `%PDF` header in **`436 ms`** (SRS target `<= 5 s`). |
| TC-14 | Invoice on closure | **Fail** | `GET /api/reports/WO-2026-0011/invoice?format=json` returned **`404 Invoice not found`**; `GET /api/invoices` returned `0` items. |
| TC-15 | Admin analytics dashboard | **Pass** | Admin `GET /api/analytics` returned `200` (`kpis`, `categoryMix`, `orderVolume`). |
| TC-16 | 7-day workload forecast | **Pass** | Flask `POST /predict` (16 daily points) returned `method: "forecaster_v1"`, 7 days, `overallConfidence: 0.85`. Express `GET /api/analytics/predict` returned `200`, 7 days (internal linear regression). |
| TC-17 | Notifications & mark-all-read | **Pass** | `GET /api/notifications` returned `200` in **`4 ms`** (SRS `<= 5 s`), `unreadBefore: 4`; `PATCH /notifications/read-all` returned `200`, `unreadAfter: 0`. |
| TC-18 | Marketplace & wallet | **Pass** | `GET /api/marketplace/wallet` (`200`) and `GET /api/marketplace/targets` (`200`). |
| TC-19 | Mobile viewport (`375 px`) | **NOT VERIFIED** | No headless browser PNG rendering available in sandbox. |

---

## SECTION 5: Defect Log, Feature Completion & Objectives

- **Defect Log:** `docs/phase4/defects.csv` (**13 open defects**: `DEF-01` to `DEF-13`).
- **Feature Status:** `docs/phase4/feature_status.csv` (**39 planned features `F-01`..`F-39` + 4 added extensions `EXT-01`..`EXT-04`**).
- **Objectives Status:** `docs/phase4/objectives_status.csv`:
  - **Completed:** `0`
  - **Partially Completed:** `5` (`OBJ-1` through `OBJ-5`)
  - **Not Completed:** `0`

| Feature Group | Test Cases Run | Defects Found | Fixed | Open |
|---|---|---|---|---|
| Authentication & RBAC | TC-01, TC-02, TC-03 | 3 (`DEF-01`, `DEF-02`, `DEF-03`) | 0 | 3 |
| Work Orders & Assignment | TC-04, TC-05, TC-11 | 2 (`DEF-04`, `DEF-10`) | 0 | 2 |
| Chat | TC-12 | 1 (`DEF-05`) | 0 | 1 |
| AI Classifier & Forecaster | TC-08, TC-16 | 1 (`DEF-06`) | 0 | 1 |
| PDF & Invoice | TC-13, TC-14 | 3 (`DEF-07`, `DEF-08`, `DEF-09`) | 0 | 3 |
| Security / Tests / CI | Root `npm test`, `test_*.cjs` | 3 (`DEF-11`, `DEF-12`, `DEF-13`) | 0 | 3 |
| **Total** | **15 executed + 4 NOT VERIFIED** | **13** | **0** | **13** |

---

## SECTION 6: Graphical Screens

**`NOT VERIFIED`** — Headless browser screenshot capture (`chrome.exe` and `msedge.exe --headless=new --screenshot`) failed to produce PNG files in this environment, so `docs/phase4/screens/` is empty.

---

## SECTION 7: Actual End-to-End Work Order Workflow

1. **Client** registers (`POST /api/auth/register`), verifies email (`POST /api/auth/verify-code`), logs in with 2FA (`POST /api/auth/login` + `/verify-login-code`), and verifies 13-digit CNIC (`POST /api/users/verify-identity`).
2. **Client** submits a service request (`POST /api/work-orders` -> `workOrder.controller.ts:11`) and optionally uploads a before-photo (`POST /api/work-orders/:id/images/before`).
3. **System/Server** creates the work order (`woService.create`), emits `emitWorkOrderCreated(wo)` over Socket.IO, and attempts auto-assignment (`assignment.service.ts`). *(Or **Field Team** browses/unlocks nearby jobs via `/api/marketplace/requests/nearby` and submits an offer).*
4. **Administrator** can override assignment (`PATCH /api/work-orders/:id/assign`).
5. **Field Team** accepts/rejects (`POST /:id/accept`, `/:id/reject`), updates progress (`PATCH /:id/progress`), uploads after-photo (`POST /:id/images/after`), and broadcasts GPS coordinates (tracking routes).
6. **AI Verification (`UNWIRED BETWEEN EXPRESS AND FLASK`):** Flask `ai-service` (`POST :5001/verify`) runs `clearflow-cv-v1.0` + `compute_structural_change` + `check_duplicate_image`, **but Express does not call `:5001`** (`AI_SERVICE_URL` is unused outside `env.ts:19`).
7. **Closure & Reporting:** Status updates via `PATCH /api/work-orders/:id/status` (unvalidated transitions). **Client** downloads completion PDF via `GET /api/reports/:code/pdf` (`pdf.service.ts`). Automatic invoice creation on closure and read-only chat lock are **not wired**.
8. **Notifications:** In-app notifications are persisted and served via `/api/notifications` and `/api/notifications/unread-count`.

---

## SECTION 8: Deployment and Installation Guide (Verified)

- **Prerequisites:** Node.js `v24.21.0`, Python `3.11.9` (for `ai-service/.venv`; global Python `3.14.7` lacks pinned wheels), PostgreSQL / Supabase (optional in-memory fallback runs locally).
- **Commands executed in order:**
  1. `cd server && npm install` -> `npm run dev` (starts Express + Swagger on port **`3000`**, health: `http://localhost:3000/api/health`).
  2. `cd ai-service && python -m venv .venv && .\.venv\Scripts\pip install -r requirements.txt` -> `.\.venv\Scripts\python.exe app.py` (starts Flask on port **`5001`**, health: `http://localhost:5001/health`).
  3. `cd client && npm install && npm run dev` (Vite dev server on port `5173`).
- **Environment Variables (`server/.env.example`, names & purpose only):**
  `PORT`, `NODE_ENV`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CORS_ORIGIN`, `EMAIL_ENABLED`, `DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`, `APPLE_CLIENT_ID`, `APPLE_TEAM_ID`, `APPLE_KEY_ID`, `APPLE_PRIVATE_KEY`, `APPLE_REDIRECT_URI` (plus `AI_SERVICE_URL` in `server/src/config/env.ts:19`).
- **README Mismatch:** Root `npm test` assumes `python` on `PATH` has `ai-service` dependencies installed, failing on Windows when a separate `.venv` is used.
- **Cloud Deployment:** Render backend `https://clearflow-bcab.onrender.com` returned `200 OK` on `/api/health`. Netlify frontend URL is not stored in the repository (`NOT VERIFIED`).

---

## SECTION 9: User Manual Summary

> Screenshots referenced in the prompt cannot be embedded because browser screenshot capture is `NOT VERIFIED` in this environment.

- **Client:** Sign Up -> Enter 4-digit email verification code -> Sign In + 2FA code -> Verify Pakistani 13-digit CNIC (`Profile` / `/users/verify-identity`) -> Submit Service Request -> Track live status & chat -> Download PDF Completion Report.
- **Field Team:** Register with Pakistani CNIC, mobile (`+923XXXXXXXXX`), category, and CNIC front photo -> Wait for Admin approval (`pending` accounts see approval notice on login) -> View assigned/marketplace jobs -> Accept job, upload After photo, share GPS, submit completion.
- **Administrator:** Sign In -> Review **Field Team Registrations** (Pending / Approved / Rejected, masked CNIC in list, full CNIC on detail view) -> Override assignments -> Inspect flagged orders -> View Analytics & 7-Day Forecast -> Export data.
- **Troubleshooting observed during verification:** (1) Creating a work order as a new Client returns `403` until 13-digit CNIC verification is submitted; (2) running `npm test` from root fails unless `ai-service/.venv` is on `PATH`; (3) `test_*.cjs` scripts fail against emptied `DEMO_USERS`.

---

## SECTION 10: Technical Features & Project Summary Data

- **Stack Versions:** React `^19.2.8`, Vite `^8.2.0`, Tailwind CSS `^4.3.3`, Express `^5.1.0`, TypeScript `^5.8.3`, Socket.IO `^4.8.3`, PDFKit `^0.16.0`, `jose` `^6.0.11`, `pg` `^8.23.1`, `@supabase/supabase-js` `^2.118.0`, Flask `3.1.3`, `scikit-learn` `1.9.1`, `torch` `2.14.1+cpu`, `torchvision` `0.29.1+cpu`.
- **Lines of Code (excluding `node_modules` / `.venv` / `dist`):**
  - `.tsx`: 46,142 (112 files) | `.ts`: 19,712 (123 files) | `.py`: 1,553 (7 files) | `.css`: 1,694 (6 files) | `.sql`: 432 (2 files) | `.cjs`/`.js`/`.mjs`: 4,797 (22 files).
- **API Endpoints & Tables:** **145** route handlers across 16 files in `server/src/routes/*.ts`; **18** PostgreSQL tables (`CREATE TABLE`) in `server/src/config/schema.sql`.
- **AI Models:**
  - **Classifier (`clearflow-cv-v1.0`):** `MobileNetV3-Small` (1024-dim ImageNet embeddings) + `StandardScaler` + `LogisticRegression` trained on 449 images (`313` train / `68` val / `68` test from `cdawn1` messy/clean rooms + `faizalkarim` clean/dirty roads); held-out test (`threshold 0.75`): **98.53% accuracy, 100% precision, 96.97% recall**.
  - **Forecaster (`clearflow-forecaster-v1.0`):** `LinearRegression` (ratio to 7-day rolling mean, 9 features) trained on 698 days of NYC 311 proxy data; 28-day walk-forward MAE **`257.08`** vs naive baseline **`426.14`** (**39.67% improvement**).
- **UN SDGs Supported by Code:**
  - **SDG 8 (Decent Work & Economic Growth):** Verified Field Team onboarding with CNIC & transparent wallet/target payouts (`PB-41`, `marketplace.routes.ts`).
  - **SDG 9 (Industry, Innovation & Infrastructure):** Automated facility ticketing, AI image verification (`classifier_v1`), and demand forecasting (`forecaster_v1`).
  - **SDG 11 (Sustainable Cities & Communities):** Municipal-style cleaning, plumbing, electrical, and waste collection dispatch (`workOrder.routes.ts`).
  - **SDG 12 (Responsible Consumption & Production):** Dedicated `E-Waste Recycling` tracking with device type and `wasteQuantityKg` (`WO-2026-0012`).

---

## SECTION 11: Planned Work for Sprints 11 and 12

- **Sprint 11 (2 developers, 2 weeks — Security & Core Integrity, 21 pts):**
  - `PB-34` (5 pts, Critical): Remove hardcoded master passwords in `auth.service.ts:1056,1136,1201`, enable `authLimiter`/`generalLimiter`, fix in-memory account lockout (`DEF-01`..`DEF-03`).
  - `PB-23` & `PB-36` (5 pts, High): Enforce valid work-order state transitions (`Closed` cannot reopen) and unify API/DB to the 6 `schema.sql` statuses (`DEF-04`, `DEF-10`).
  - `PB-24` (3 pts, Medium): Block `POST /api/chat/:workOrderCode` when status is `Closed` (`DEF-05`).
  - `PB-26` (3 pts, Medium): Restrict `CORS_ORIGIN` and remove dev fallback `JWT_SECRET` (`DEF-11`).
  - `PB-35` (5 pts, High): Wire Express `ai.service.ts` and `/api/analytics/predict` to Flask `:5001` (`AI_SERVICE_URL`) (`DEF-06`).
- **Sprint 12 (2 developers, 2 weeks — Reporting, Tests & Polish, 16 pts):**
  - `PB-31` & `PB-30` (8 pts, Medium): Auto-generate invoice on `Closed`, add PDF retry queue, remove unsupported static ISO/bank/tax strings, align currency to `PKR` (`DEF-07`, `DEF-08`, `DEF-09`).
  - `PB-39` & `PB-32` (5 pts, Medium): Fix root `npm test` to use `ai-service/.venv` and update `test_*.cjs` / Vitest integration tests (`DEF-12`, `DEF-13`).
  - `PB-33` (3 pts, Low): Update `README.md`, add client Vitest smoke tests, and capture verified UI screenshots.

---

## SECTION 12: Final Report

- **(a) `NOT VERIFIED` Items:**
  1. GitHub Pull Requests (`gh pr list`) — `gh` CLI not installed.
  2. Browser GUI screenshots (`docs/phase4/screens/*.png`, `docs/phase4/testcases/*.png`) and `TC-19` mobile `375 px` layout — headless Chrome/Edge failed to emit PNGs in sandbox.
  3. Live browser GPS map rendering & 30-second update interval (`TC-09`, `TC-10`).
  4. `TC-06` (admin override via UI/API), `TC-07` (multipart image upload), live SMTP email delivery, external OAuth (Google/Apple), and Netlify frontend URL.
- **(b) Things Not Done & Why:**
  - Source-code/test edits were prohibited by Ground Rule 2 (all 13 bugs were logged in `defects.csv` rather than fixed).
  - Real browser screenshots could not be captured because Chrome/Edge headless rendering did not write files in this environment.
- **(c) Top 5 Risks to the Demo (in order):**
  1. **Hardcoded master passwords & disabled login rate limiter (`DEF-01`, `DEF-02`, `DEF-03`):** Any reviewer inspecting `auth.service.ts` or testing brute-force lockout will observe immediate security failures.
  2. **Express not wired to Flask AI service (`DEF-06`):** Demoing `/verify` or `/predict` through the main web UI hits Express local logic rather than the trained `clearflow-cv-v1.0` and `forecaster_v1` models.
  3. **Unvalidated work-order lifecycle & post-closure chat (`DEF-04`, `DEF-05`):** A `Closed` work order can be reopened to `Open` and still accepts chat messages.
  4. **Missing auto-invoice on close & static PDF claims (`DEF-07`, `DEF-08`):** Closing a work order leaves `/invoices` empty (`404` on invoice lookup), and PDFs display unverified ISO/bank/tax claims.
  5. **Failing root `npm test` & broken legacy integration scripts (`DEF-12`, `DEF-13`):** Running `npm test` from root or running `test_*.cjs` during live evaluation fails out of the box.
