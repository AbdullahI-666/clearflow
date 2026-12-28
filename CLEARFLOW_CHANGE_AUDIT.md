# ClearFlow Repository Change Audit (FYP Phase 3)

**Audit Date:** 2026-11-30  
**Repository:** `C:\Users\ikram\.gemini\antigravity\scratch\clearflow`  
**Remote:** `https://github.com/AbdullahI-666/clearflow.git`  
**Baseline:** 15 Oct 2026 (2 commits on 14 Sep 2026 by Abdullah Ikram, 12 MongoDB collections, 61 REST endpoints, 35/39 features done, 4 partial)  
**Latest Remote Branch Inspected:** `origin/main` (`99f306e`, 2026-11-24)  
**Local Working Tree (`HEAD`):** `main` at `9fb7cdf` (11 commits behind `origin/main`)

---

## Step 1 — Git State

### 1.1 Raw Git Command Outputs

**`git remote -v`**
```text
origin	https://github.com/AbdullahI-666/clearflow.git (fetch)
origin	https://github.com/AbdullahI-666/clearflow.git (push)
```

**`git fetch --all --prune`**
```text
From https://github.com/AbdullahI-666/clearflow
   9fb7cdf..99f306e  main       -> origin/main
```

**`git branch -a -vv`**
```text
  feature/ai-classifier                31700ed feat: integrate AI verification & forecasting, enhanced reporting, and deployment configuration
* main                                 9fb7cdf [origin/main: behind 11] feat: add multi-category predictive demand charts and category-specific vision checkers
  remotes/origin/HEAD                  -> origin/main
  remotes/origin/feature/ai-classifier 31700ed feat: integrate AI verification & forecasting, enhanced reporting, and deployment configuration
  remotes/origin/main                  99f306e style: restore rich 3-stage portal animations and full shader fidelity while keeping fast local API responses
```

**`git status`**
```text
On branch main
Your branch is behind 'origin/main' by 11 commits, and can be fast-forwarded.
  (use "git pull" to update your local branch)

nothing to commit, working tree clean
```

**`git stash list` & `git tag -l`**
- `git stash list`: *(empty)*
- `git tag -l`: *(empty)*

**Pull Request Information (`gh pr list --state all`)**
- `NOT AVAILABLE` (`gh` CLI is not installed on this machine: `gh : The term 'gh' is not recognized...`).

**`git shortlog -sne --all`**
```text
    11	Ahsan Khalid <l1s22bsse0051@ucp.edu.pk>
     8	Abdullah Ikram <abdullahikram666@gmail.com>
```

**Ahead/Behind Counts (`git rev-list --left-right --count HEAD...origin/<branch>`)**
| Remote Branch | Local `HEAD` Ahead | Remote Ahead (`Behind`) | Summary |
|---|---:|---:|---|
| `origin/main` | 0 | 11 | Local `main` (`9fb7cdf`) is 11 commits behind `origin/main` (`99f306e`) |
| `origin/feature/ai-classifier` | 5 | 0 | Local `main` (`9fb7cdf`) is 5 commits ahead of `origin/feature/ai-classifier` (`31700ed`) |

**Full History (`git log --all --graph --date=iso --pretty=format:'%h | %ad | %an <%ae> | %s'`)**
```text
* 99f306e | 2026-11-24 21:05:26 +0500 | Ahsan Khalid <l1s22bsse0051@ucp.edu.pk> | style: restore rich 3-stage portal animations and full shader fidelity while keeping fast local API responses
* 49c0271 | 2026-11-24 19:44:32 +0500 | Ahsan Khalid <l1s22bsse0051@ucp.edu.pk> | fix(auth,perf): route localhost to local API, support master credentials, and optimize animation fps
* f4781dc | 2026-11-24 19:19:39 +0500 | Ahsan Khalid <l1s22bsse0051@ucp.edu.pk> | fix(launcher): wait for server port 3000 health probe before launching browser
* 3410378 | 2026-11-24 19:10:27 +0500 | Ahsan Khalid <l1s22bsse0051@ucp.edu.pk> | Update README.md
* 3620b83 | 2026-11-24 19:09:56 +0500 | Ahsan Khalid <l1s22bsse0051@ucp.edu.pk> | Update README.md
* bd2592d | 2026-11-24 19:04:27 +0500 | Ahsan Khalid <l1s22bsse0051@ucp.edu.pk> | fix(seed): eliminate Windows libuv UV_HANDLE_CLOSING assertion on seed completion
* aed5538 | 2026-11-24 18:55:15 +0500 | Ahsan Khalid <l1s22bsse0051@ucp.edu.pk> | fix(launcher): guard seed sequence against cloud db timeouts and auto-compile client in run_all.ps1
* c726e72 | 2026-11-24 18:31:07 +0500 | Ahsan Khalid <l1s22bsse0051@ucp.edu.pk> | docs: update ClearFlow_Project_Facts audit report with latest architecture, cloud deployments, and Supabase/Brevo configs
* 212407e | 2026-11-24 18:15:54 +0500 | Ahsan Khalid <l1s22bsse0051@ucp.edu.pk> | docs: update README with unified architecture, telemetry, chat, wallets, and modern tech stack
* 3f351b9 | 2026-11-24 18:09:21 +0500 | Ahsan Khalid <l1s22bsse0051@ucp.edu.pk> | fix(deploy): add resilient Supabase fallbacks, bind 0.0.0.0, and configure server build target
* 65e84a2 | 2026-11-24 17:50:38 +0500 | Ahsan Khalid <l1s22bsse0051@ucp.edu.pk> | feat: complete ClearFlow FMS production features, telemetry, chat, and UI enhancements
* 9fb7cdf | 2026-11-02 17:23:28 +0500 | Abdullah Ikram <abdullahikram666@gmail.com> | feat: add multi-category predictive demand charts and category-specific vision checkers
* 2f2b7a5 | 2026-10-28 16:36:04 +0500 | Abdullah Ikram <abdullahikram666@gmail.com> | fix(auth): support global registrations, Pakistani phone formats, FieldTeam role, and dynamic origin verification links
* ac2daff | 2026-10-26 18:33:05 +0500 | Abdullah Ikram <abdullahikram666@gmail.com> | fix: increase client timeout to 60s and add resilient demo session fallback
* e8cf087 | 2026-10-26 14:06:54 +0500 | Abdullah Ikram <abdullahikram666@gmail.com> | build: add client/.env.production for Netlify deployment
* 1a65172 | 2026-10-26 14:06:39 +0500 | Abdullah Ikram <abdullahikram666@gmail.com> | feat: configure live Render backend URL and trust proxy for Netlify deployment
* 31700ed | 2026-10-19 12:57:55 +0500 | Abdullah Ikram <abdullahikram666@gmail.com> | feat: integrate AI verification & forecasting, enhanced reporting, and deployment configuration
* eff195c | 2026-09-14 17:43:07 +0500 | Abdullah Ikram <abdullahikram666@gmail.com> | fix(ci): update backend & frontend workflows and lockfiles
* a58ae6f | 2026-09-14 17:27:10 +0500 | Abdullah Ikram <abdullahikram666@gmail.com> | Initial commit - ClearFlow FMS Unified Monorepo
```

### 1.2 Local vs. GitHub (`origin`) Sync Table

| Direction | Status | Details |
|---|---|---|
| **On GitHub (`origin/main`), NOT locally** (would arrive on `git pull`) | **11 commits** (`65e84a2` through `99f306e`, all by Ahsan Khalid on 2026-11-24) | Major rewrite migrating MongoDB/Mongoose to Supabase PostgreSQL + in-memory fallback, adding marketplace/wallets/points/OAuth/complaints/scheduler/CNIC verification, 14 `scripts/*.mjs`, 49 UI components, updated `README.md`, `ClearFlow_Project_Facts.md`, `run_all.ps1`, and auth/animation tweaks. |
| **Locally, NOT on GitHub** (would be pushed on `git push`) | **0 commits** | Local `main` (`9fb7cdf`) and `feature/ai-classifier` (`31700ed`) are both already on `origin`. |
| **Uncommitted / Staged Local Changes** | **None** (before creating this audit file) | `git status` reported `nothing to commit, working tree clean`. Local untracked/gitignored files exist under `ai-service/data/raw/` (Kaggle datasets) and `ai-service/.venv/`. |

---

## Step 2 — Who Changed What (Since 2026-09-14)

All 17 commits after the 2026-09-14 baseline (`eff195c`):

| Hash | Date | Author | Message | Files | +/- | Plain Summary from Diff & Flags |
|---|---|---|---|---:|---:|---|
| `31700ed` | 2026-10-19 | Abdullah Ikram | `feat: integrate AI verification & forecasting, enhanced reporting, and deployment configuration` | 65 | +7095 / -779 | Added trained `classifier_v1.joblib` (MobileNetV3+LR) and `forecaster_v1.joblib` (LinearRegression) with training/fetch scripts, rewrote `vision.service.ts` and `pdf.service.ts`, added `netlify.toml`, `aiVerificationLog.model.ts`, and 4 AI/audit docs. **Flag:** Mixes AI model/training, PDF reporting, Netlify config, and test PDFs in one large commit. |
| `1a65172` | 2026-10-26 | Abdullah Ikram | `feat: configure live Render backend URL and trust proxy for Netlify deployment` | 3 | +9 / -1 | Added `/api/*` proxy redirect to `https://clearflow-bcab.onrender.com/api/:splat` in `netlify.toml` and `client/public/_redirects`, and enabled `app.set('trust proxy', 1)` in `server/src/app.ts`. |
| `e8cf087` | 2026-10-26 | Abdullah Ikram | `build: add client/.env.production for Netlify deployment` | 1 | +1 / -0 | Added `client/.env.production` setting `VITE_API_URL=https://clearflow-bcab.onrender.com/api`. |
| `ac2daff` | 2026-10-26 | Abdullah Ikram | `fix: increase client timeout to 60s and add resilient demo session fallback` | 5 | +55 / -3 | Increased Axios timeout to 60s, added `client/netlify.toml`, and added offline demo-user fallback login in `LoginForm.tsx` and `RegisterForm.tsx` on network/timeout errors. |
| `2f2b7a5` | 2026-10-28 | Abdullah Ikram | `fix(auth): support global registrations, Pakistani phone formats, FieldTeam role, and dynamic origin verification links` | 5 | +58 / -27 | Updated registration/login validation, Pakistani phone regex, `FieldTeam` role handling, and dynamic origin URLs for email verification links. |
| `9fb7cdf` | 2026-11-02 | Abdullah Ikram | `feat: add multi-category predictive demand charts and category-specific vision checkers` | 7 | +1249 / -70 | Added `PredictiveDemandChart.tsx` and category-specific vision verification logic in `vision.service.ts`, `ai.service.ts`, and `WorkOrderDetail.tsx`. |
| `65e84a2` | 2026-11-24 | Ahsan Khalid | `feat: complete ClearFlow FMS production features, telemetry, chat, and UI enhancements` | 246 | +67269 / -8280 | Replaced Mongoose/MongoDB with Supabase PostgreSQL (`schema.sql`, `supabase.ts`, interface-only `models/*.ts`) + in-memory stores; added marketplace/bidding, wallets/points, OAuth, complaints chat, scheduler, CNIC gate, 14 `scripts/*.mjs`, 40+ UI components, and **reverted** `vision.service.ts` category-specific checkers and `ai.service.ts` Python AI calls. **Flag:** Massive monolithic commit mixing database migration, new marketplace/wallet domain, UI overhaul, and overwriting prior AI/vision work without mentioning the DB swap or AI disconnect in the message. |
| `3f351b9` | 2026-11-24 | Ahsan Khalid | `fix(deploy): add resilient Supabase fallbacks, bind 0.0.0.0, and configure server build target` | 4 | +50 / -38 | Added placeholder Supabase fallback strings in `client/src/lib/supabase/client.ts`, updated `server/src/config/supabase.ts` and `server/src/server.ts` (`0.0.0.0` bind), and updated root `package.json` scripts. |
| `212407e` | 2026-11-24 | Ahsan Khalid | `docs: update README with unified architecture, telemetry, chat, wallets, and modern tech stack` | 1 | +39 / -16 | Updated `README.md` to replace MongoDB Atlas references with React 19, Express 5, Supabase PostgreSQL, and wallet milestones. |
| `c726e72` | 2026-11-24 | Ahsan Khalid | `docs: update ClearFlow_Project_Facts audit report with latest architecture, cloud deployments, and Supabase/Brevo configs` | 1 | +32 / -20 | Updated `ClearFlow_Project_Facts.md` environment variables and architecture notes from MongoDB/SendGrid to Supabase/Brevo. |
| `aed5538` | 2026-11-24 | Ahsan Khalid | `fix(launcher): guard seed sequence against cloud db timeouts and auto-compile client in run_all.ps1` | 3 | +49 / -31 | Updated `run_all.ps1` to use `.venv` Python and auto-build `client/dist`, and guarded `categories.seed.ts` / `run.ts` against DB timeouts. |
| `bd2592d` | 2026-11-24 | Ahsan Khalid | `fix(seed): eliminate Windows libuv UV_HANDLE_CLOSING assertion on seed completion` | 1 | +0 / -3 | Removed `await pgPool.end()` from `server/src/seeds/run.ts` before `process.exit(0)`. |
| `3620b83` | 2026-11-24 | Ahsan Khalid | `Update README.md` | 1 | +326 / -74 | Rewrote `README.md` with portal overview, service list, installation steps, and architecture diagram. |
| `3410378` | 2026-11-24 | Ahsan Khalid | `Update README.md` | 0 | +0 / -0 | **Flag:** Empty commit (0 files changed). |
| `f4781dc` | 2026-11-24 | Ahsan Khalid | `fix(launcher): wait for server port 3000 health probe before launching browser` | 1 | +23 / -6 | Updated `run_all.ps1` to poll `http://localhost:3000/api/health` up to 25 times before opening the browser. |
| `49c0271` | 2026-11-24 | Ahsan Khalid | `fix(auth,perf): route localhost to local API, support master credentials, and optimize animation fps` | 7 | +33 / -15 | Routed `localhost` frontend requests to local `/api`, lowered `ClearFlowPreloader` `minDuration` to 350ms and shader DPR to 1, and added hardcoded master passwords in `auth.service.ts`. **Flag:** Introduces critical master-password bypass in `auth.service.ts` under a routine `fix(auth,perf)` message. |
| `99f306e` | 2026-11-24 | Ahsan Khalid | `style: restore rich 3-stage portal animations and full shader fidelity while keeping fast local API responses` | 4 | +5 / -5 | Reverted `minDuration` back to `2000` and shader DPR back to `Math.min(window.devicePixelRatio || 1, 2)` in UI components. |

### 2.1 Changes Grouped by Area (Baseline `eff195c` -> `origin/main` `99f306e`)
- **Client (React):** UI overhaul with 49 `components/ui/*` components, OAuth callback & social auth modals, `WalletPage`, `OperationsManagement`, `PredictiveDemandChart`, `LiveTrackingMap` updates, `ChatWindow` complaints/contacts, `client/.env.production`, `client/netlify.toml`.
- **Server (Express):** Migrated persistence from MongoDB/Mongoose to Supabase PostgreSQL (`pg` + `@supabase/supabase-js` + `schema.sql`) with in-memory fallbacks; added `marketplace`, `scheduler`, `admin`, `oauth` services/controllers/routes; updated `pdf.service.ts`, `email.service.ts` (Brevo), `auth.service.ts` (OAuth, login codes, master passwords), `vision.service.ts` (`sharp`/libvips).
- **AI Service (Flask):** Added `classifier_v1.joblib` + `forecaster_v1.joblib` and training/fetch/smoke scripts; updated `app.py`, `requirements.txt`, `tests/test_routes.py`.
- **Database Models:** Converted all 12 Mongoose models to TS interfaces and added 5 new model interfaces (`bonusReward`, `fieldMemberWallet`, `marketplaceOffer`, `pointsTransaction`, `walletTransaction`) + 18 PostgreSQL tables in `server/src/config/schema.sql`.
- **Tests:** Added `server/tests/unit/vision.test.ts` (5 unit tests), expanded `ai-service/tests/test_routes.py` (4 -> 10 tests), added 14 `scripts/*.mjs` E2E/verification scripts.
- **CI/Workflows:** Updated `.github/workflows/ci-ai.yml` (removed `|| true`, line 25).
- **Docs:** Added `ClearFlow_Project_Facts.md`, `ClearFlow_Timeline_Evidence.md`, `ai-service/AI_WORK_REPORT.md`, `ai-service/CAMPUS_PHOTO_GUIDE.md`, `ai-service/DATA_SOURCES.md`, `ai-service/MODEL_CARD.md`; updated `README.md`.
- **Config:** Added `netlify.toml`, `client/netlify.toml`, `client/.env.production`, updated `.gitignore`, `package.json`, `run_all.ps1`, `server/.env.example`.

### 2.2 Files Added, Deleted, Renamed & Large Files
- **Deleted or Renamed since 2026-09-14:** **0 files deleted or renamed** (`git diff --name-status --diff-filter=DR eff195c..origin/main` returned empty).
- **Added / Modified:** 280+ files added/modified across `client/`, `server/`, `ai-service/`, `scripts/`, and root docs.
- **Largest Tracked Files Added to `origin/main`:**
  - `client/public/samples/destroyed-before.jpg` & `client/src/assets/samples/destroyed-before.jpg` (1,155,690 bytes each — duplicated sample image)
  - `client/public/samples/repaired-after.jpg` & `client/src/assets/samples/repaired-after.jpg` (835,643 bytes each — duplicated sample image)
  - `server/package-lock.json` (192,742 bytes), `client/package-lock.json` (161,842 bytes)
  - `client/public/easypaisa-logo.png` (124,641 bytes), `client/public/clearflow-avatar.png` & `server/src/assets/clearflow-avatar.png` (109,145 bytes each)
  - `ai-service/models/classifier_v1.joblib` (30,045 bytes), `ai-service/models/forecaster_v1.joblib` (1,025 bytes)
  - Sample PDFs committed: `sample_invoice_output.pdf` (6,028 B), `sample_report_output.pdf` (6,453 B), `server/test_invoice.pdf` (3,468 B), `server/test_report.pdf` (3,742 B)
- **Large Local Untracked/Gitignored Files:**
  - `ai-service/data/raw/public/faizalkarim_cleandirty_road_classification/` (multiple images up to 11.25 MB, 9.91 MB, 4.44 MB)
  - `client/dist/assets/index-L_NjW4oG.js` (1.07 MB)

---

## Step 3 — Feature Status Re-Check (`origin/main` at `99f306e`)

| Item | Status | Evidence & Findings on `origin/main` (`99f306e`) |
|---|---|---|
| **a) Work order status transition validation** | **NOT DONE** | `server/src/services/workOrder.service.ts:511-561` (`updateStatus`) accepts any status string (`status: ... \| string`) and directly executes `UPDATE work_orders SET status = $1` and `mockWo.status = status as any` with **zero transition-rule validation**. `server/src/validators/workOrder.validator.ts:54-69` (`updateStatusValidator`) only validates that `status` is one of 12 enum strings (not valid state transitions, and includes extra states beyond the 6 core ones like `PendingClientConfirmation`, `RevisionRequired`, `Completed`, `Cancelled`, `Declined`, `Disputed`, while `schema.sql:92` `CHECK` constraint still only allows the 6 baseline states `'Open','Assigned','InProgress','PendingReview','Closed','Flagged'`). |
| **b) Notifications & Email wiring** | **DONE (In-App) / PARTIAL (Email)** | **In-App/Socket:** `notification.service.ts:68-159` (`create`) writes to `IN_MEMORY_NOTIFS`, inserts into PostgreSQL `notifications` table, and calls `emitNotification`. It is wired in `workOrder.service.ts:254,565-615,790,871,942,1146`, `assignment.service.ts:5`, and `marketplace.service.ts:3,993,1157,1171,1433` for creation, assignment, status changes, completion, and AI flagging. **Email:** `email.service.ts:67,251,423` supports Brevo/SMTP, but `sendVerificationEmail` and `sendPasswordResetEmail` are only called in `auth.service.ts` and `user.controller.ts` (auth/verification flows), **not** on work-order status/assignment/completion events. |
| **c) Chat read-only when Closed** | **NOT DONE** | `server/src/services/chat.service.ts:263-318` (`sendMessage`) and `server/src/socket/chat.handler.ts:10-42` never check whether the work order's status is `Closed` before persisting/broadcasting messages. `client/src/features/chat/components/ChatWindow.tsx:2772,2785` only disables input/send via `disabled={isSending}` and `disabled={!inputText.trim() \|\| isSending}`. |
| **d) Separate E-waste certificate (F-30) & PDF retry (F-31)** | **NOT DONE** | `server/src/services/pdf.service.ts` and `server/src/controllers/report.controller.ts` contain **no** e-waste disposal certificate generator (grepping `Certificate\|E-Waste\|ewaste` in `pdf.service.ts`, `report.controller.ts` returns 0 matches) and **no** PDF generation retry/backoff mechanism (`retry\|attempts` returns 0 matches). `report.routes.ts` only exposes `/worker-monthly/pdf`, `/:id/pdf`, and `/:id/invoice`. |
| **e) AI Verification** | **PARTIAL (Disconnected ML + Classical Vision)** | **Trained model exists in `ai-service/`:** `ai-service/models/classifier_v1.joblib` + `classifier_v1.json` trained by `ai-service/scripts/train_classifier.py` using `torchvision.models.mobilenet_v3_small` (1024-dim embeddings) + `StandardScaler` + `LogisticRegression` on 449 Kaggle images (`cdawn1/messy-vs-clean-room`: 212; `faizalkarim/cleandirty-road-classification`: 237; split 313/68/68). Metrics from `classifier_v1.json` (threshold 0.50 & 0.75 on `test_combined`, n=68): **Accuracy 0.9853, Precision 1.0, Recall 0.9697, F1 0.9846** (marked `"provisional": true`, `"campus_evaluation": null`; cross-dataset domain-shift recall drops to 0.6018 / 0.1887). Served at `ai-service/app.py:228` (`POST /verify`). **HOWEVER, Express does NOT call `ai-service`:** `server/src/services/ai.service.ts:107-170` calls `performAiQualityVerification` in `server/src/services/vision.service.ts`, which computes classical `sharp`/libvips metrics (16x16 dHash Hamming distance, 64x64 grayscale SSIM, edge variance delta, RGB channel luminance/color shift) — and commit `65e84a2` removed the category-specific checkers from `9fb7cdf`. **Randomness:** No `Math.random()` or Python `random` is used in AI verification or `ai-service/app.py` (`Math.random` is only used for mock `_id` / `X-Entity-Ref-ID` generation in `server/src/`). |
| **f) Workload Forecast** | **PARTIAL (Disconnected ML + Hardcoded Fallback)** | `ai-service/models/forecaster_v1.joblib` + `forecaster_v1.json` (trained by `train_forecaster.py` on 698 days of NYC 311 data, LinearRegression ratio-to-7-day-rolling-mean, 28-day walk-forward MAE 257.08 vs naive 426.14 = **39.67% improvement**) is served at `ai-service/app.py:378` (`POST /predict`). **HOWEVER**, `server/src/services/ai.service.ts:177-269` (`generateWorkloadForecast`) does **not** call `ai-service`; it runs a simple TypeScript OLS linear regression on `work_orders` counts from the last 30 days, falling back to **7 hardcoded points** (`2026-08-26` to `2026-09-01`) when `<5` DB rows exist, applies hardcoded weekday multipliers (`1.18`, `1.10`, `0.65`) and hardcoded category splits (`0.38, 0.26, 0.20, 0.16`), and returns `model: 'scikit-learn Linear Regression...'` and `confidence: 0.88`. No random noise is used. |
| **g) PDF Report & Invoice Text Claims** | **STILL PRESENT (Updated Claims)** | `server/src/services/pdf.service.ts` no longer mentions SHA-256, but still embeds unverified/static regulatory & banking claims: `NTN: 8492015-7 • PRA Reg: LHR-92014` (`pdf.service.ts:47,204,254`), `PRA & ISO COMPLIANT RECORD` (`:196`), `Audit Standard ISO 9001` / `Certified compliant with ClearFlow ISO 9001 Facility Auditing Standards` (`:560,673`), `Meezan Bank Limited` (`:317`), and `ClearFlow Treasury (Lahore Hub)` (`:408`). |
| **h) Security** | **PARTIAL / CRITICAL FLAWS** | - **CORS:** `app.ts:39` `cors({ origin: ENV.CORS_ORIGIN || '*' })` where `env.ts:17` defaults `CORS_ORIGIN` to `'*'`.<br>- **JWT Secret:** `env.ts:5-8,12` exits in `NODE_ENV=production` if `JWT_SECRET` is missing or equals `'<removed-jwt-fallback>'`, otherwise falls back to `'<removed-jwt-fallback>'` in non-prod.<br>- **Rate Limiting:** **Effectively DISABLED** — `rateLimiter.middleware.ts:13,22` sets `max: 10_000_000` and `skip: () => true` on both `generalLimiter` and `authLimiter`.<br>- **Password Hashing & Auth Bypass:** Uses `bcryptjs` (`auth.service.ts:2,180,324`, cost 10–12), **HOWEVER** `auth.service.ts:853,933,997` contains **hardcoded master passwords** (`'removed master password'`, `'removed master password'`, `'removed master password'`, `'removed master password'`, `'removed master password'`) that bypass `bcrypt.compare` for any account! Also `report.controller.ts:57-64,121-128` has `const isDemoClient = true;` bypassing client ownership checks on reports/invoices.<br>- **Input Validation:** `express-validator` via `validate.middleware.ts` on auth, team, and workOrder creation/status/rating routes. |
| **i) CI Workflows** | **DONE (Fixed)** | 3 workflows in `.github/workflows/`: `ci-ai.yml` (runs `pytest` without `\|\| true`), `ci-backend.yml` (`npm run build` + `npm test`), `ci-frontend.yml` (`npm run build`). Test/build failures now fail CI. |
| **j) New Features vs. Baseline** | **ADDED** | Supabase PostgreSQL + in-memory hybrid persistence (`schema.sql`), Marketplace bidding & quotations (`marketplace.routes.ts`, `ClientOffersModal`, `NearbyMarketplaceBiddingCard`), Field-member wallets, withdrawal requests, points & weekly target bonuses (`WalletPage`, `AdminWalletModal`, `FieldWalletModal`, `TargetMilestoneInspectionModal`), Google & Apple OAuth 2.0 (`oauth.service.ts`, `OAuthCallbackPage`), Complaints & Support hub (`chat.routes.ts` `/complaints`), Cron Scheduler (`scheduler.routes.ts`), CNIC identity verification gate (`IdentityVerificationModal`), Multi-admin operations management (`OperationsManagement`), and Multi-category `PredictiveDemandChart.tsx`. |

---

## Step 4 — Recounted Numbers (`origin/main` at `99f306e`)

| Metric | Baseline (15 Oct 2026) | Current (`origin/main` `99f306e`) | Details |
|---|---:|---:|---|
| **Database Tables / Models** | 12 MongoDB collections | **18 PostgreSQL tables** / **17 TS model files** | `schema.sql` (18 tables): `users`, `service_categories`, `field_teams`, `field_team_members`, `work_orders`, `assignments`, `invoices`, `notifications`, `chat_messages`, `gps_logs`, `marketplace_offers`, `field_member_wallets`, `wallet_transactions`, `points_transactions`, `bonus_rewards`, `ratings`, `settings`, `ai_verification_logs`. (`server/src/models/*.model.ts` has 17 interface files; `field_team_members` is a junction table.) |
| **REST Endpoints** | 61 | **139** (Express) + **3** (Flask) | `app.ts` health (1), `ai` (6), `analytics` (5), `auth` (21), `category` (6), `chat` (12), `invoice` (7), `marketplace` (22), `notification` (4), `report` (3), `scheduler` (3), `settings` (2), `team` (7), `tracking` (6), `user` (16), `workOrder` (18). Flask `ai-service/app.py`: `/health`, `/verify`, `/predict`. |
| **React Routes / Pages** | *(not specified)* | **51 route paths** / **26 page components** | Defined in `client/src/app/router.tsx`; backed by 49 `components/ui/*` components and 12 `shared/components/*`. |
| **Lines of Code (tracked, non-binary)** | *(not specified)* | **78,954 lines** across 298 files | `client`: 48,958 lines (154 files); `server`: 18,984 lines (105 files); `scripts`: 2,503 lines (14 files); `ai-service`: 2,384 lines (15 files); root docs/config/CI: 2,125 lines (10 files). *(Excludes `node_modules`, `dist`, `package-lock.json`, images, PDFs, `.joblib`.)* |

### 4.1 Key Dependency Versions (`origin/main`)
- **Server (`server/package.json`):** `express` `^5.1.0`, `@supabase/supabase-js` `^2.118.0`, `pg` `^8.23.1`, `bcryptjs` `^3.0.2`, `jose` `^6.0.11`, `sharp` `^0.35.4`, `pdfkit` `^0.16.0`, `socket.io` `^4.8.3`, `node-cron` `^4.6.0`, `nodemailer` `^6.10.1`, `typescript` `^5.8.3`, `vitest` `^3.0.0`. *(Note: `mongoose` has been removed.)*
- **Client (`client/package.json`):** `react` `^19.2.8`, `react-router-dom` `^7.18.2`, `vite` `^8.2.0`, `typescript` `~6.0.2`, `tailwindcss` `^4.3.3`, `@supabase/supabase-js` `^2.118.0`, `chart.js` `^4.5.1`, `leaflet` `^1.9.4`, `framer-motion` `^14.7.1`, `socket.io-client` `^4.8.3`.
- **AI Service (`ai-service/requirements.txt`):** `Flask==3.1.3`, `torch==2.14.1+cpu`, `torchvision==0.29.1+cpu`, `scikit-learn==1.9.1`, `joblib==1.6.0`, `pandas==3.0.6`, `numpy==2.4.6`, `pillow==12.3.0`, `pytest==9.1.1`.

---

## Step 5 — Tests (Executed Locally on `HEAD` `9fb7cdf`)

> **Note:** Local tests ran against the checked-out `HEAD` (`9fb7cdf`) per the read-only constraint (`origin/main` at `99f306e` also modified `server/tests/unit/vision.test.ts` by 2 lines).

| Suite | Command | Result | Details |
|---|---|---|---|
| **AI Service (`pytest`)** | `ai-service\.venv\Scripts\python.exe -m pytest -v ai-service/tests/` | **10 passed in 38.03s** (exit 0) | All 10 tests in `ai-service/tests/test_routes.py` passed (`test_no_random_import_in_app` through `test_predict_deterministic_and_forecaster_v1`). |
| **Server (`vitest`)** | `cd server && npm test` (`vitest run`) | **7 passed (2 files) in 3.53s** (exit 0) | `tests/unit/haversine.test.ts` (2 passed), `tests/unit/vision.test.ts` (5 passed). |
| **Root `npm test`** | `npm test` (`npm --prefix server run test && python -m pytest ai-service/tests`) | **FAILED** (exit 1) | Vitest passed (7/7), then `python -m pytest` used global Python 3.14.7 instead of `ai-service/.venv` and failed with `ModuleNotFoundError: No module named 'joblib'`. |
| **Integration Scripts** | `scripts/*.mjs` (14) & `server/test_*.cjs` (7) | **NOT RUN** | Require a live running server/database instance. |

---

## Step 6 — Docs and Support Files (`origin/main` at `99f306e`)

- **`README.md`:** Rewritten in commits `212407e` and `3620b83` to describe React 19, Express 5, Supabase PostgreSQL / in-memory persistence, 3 portals, wallet milestones, and `.\run_all.ps1`. **Inaccuracy:** Lists Python Service on port `5001` as part of the architecture, whereas `server/src/services/ai.service.ts` no longer calls `AI_SERVICE_URL`.
- **`server/.env.example`:** Exists (27 lines). Updated for `DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `GOOGLE_CLIENT_*`, `APPLE_*`. **Gap:** Omits `AI_SERVICE_URL`, `BREVO_API_KEY`, `SMTP_*`, and `CLOUDINARY_*` even though `server/src/config/env.ts` reads them.
- **`run_all.ps1`:** Updated in `aed5538` and `f4781dc` to launch `ai-service/.venv` Python (port 5001), run `npm run seed`, build `client/dist` if missing, launch `server` (`npm run dev`), and poll `/api/health` before opening `http://localhost:3000`.
- **Swagger (`server/src/config/swagger.ts`):** Configures OpenAPI 3.0.0 at `/api-docs`, scanning `apis: ['./src/routes/*.js']`.
- **New Documentation Files:**
  - `ClearFlow_Project_Facts.md` (1,051 lines) — prior audit report updated in `c726e72`.
  - `ClearFlow_Timeline_Evidence.md` (612 lines) — git/timeline evidence log added in `31700ed`.
  - `ai-service/AI_WORK_REPORT.md` (336 lines), `ai-service/MODEL_CARD.md` (108 lines), `ai-service/DATA_SOURCES.md` (103 lines), `ai-service/CAMPUS_PHOTO_GUIDE.md` (62 lines) — all added in `31700ed`.

---

## Step 7 — Summary for FYP Phase 3

### A. What Was Genuinely Improved Since the Baseline
1. **Trained ML Models & Evaluation (`ai-service/`):** Real `MobileNetV3-Small + LogisticRegression` classifier (`classifier_v1.joblib`, 98.53% test accuracy on 68 held-out Kaggle images) and `LinearRegression` demand forecaster (`forecaster_v1.joblib`, 39.67% lower MAE than naive on 28-day walk-forward NYC 311 evaluation) were trained, documented, and tested (`10/10` pytest passing).
2. **CI Pipeline Fixed:** `.github/workflows/ci-ai.yml` no longer swallows test failures with `|| true`.
3. **Database & Feature Expansion (`origin/main`):** Migrated persistence schema to PostgreSQL (`schema.sql`, 18 tables), added OAuth 2.0, marketplace bidding, worker wallets/points, complaints hub, CNIC verification, and a scheduler.
4. **In-App Notifications & Email Verification:** In-app/Socket.IO notifications are wired across work-order and marketplace lifecycle events; Brevo/SMTP email verification and password reset are implemented.

### B. What Was Only Cosmetic or Still Incomplete
1. **AI Microservice Disconnected in `origin/main`:** `server/src/services/ai.service.ts` never calls `AI_SERVICE_URL` (`http://localhost:5001`). Verification uses classical `sharp` (SSIM/dHash) metrics, and `generateWorkloadForecast()` uses a TypeScript OLS fallback over 7 hardcoded dates when `<5` DB rows exist while still labeling its output `'scikit-learn Linear Regression'`.
2. **Work Order Status Transitions (`F-14`):** `updateStatus` still has no transition-state machine; any status string can jump to any other status, and `workOrder.validator.ts` allows 12 statuses while `schema.sql` `CHECK` only allows 6.
3. **Chat Read-Only After Closure:** Closed work orders still allow new chat messages in both REST (`chat.service.ts`) and Socket.IO (`chat.handler.ts`) and UI (`ChatWindow.tsx`).
4. **F-30 & F-31:** Separate e-waste disposal certificate and PDF generation retry remain **NOT DONE**.
5. **PDF Claims:** PDFs still hardcode static `ISO 9001`, `NTN: 8492015-7`, `PRA Reg: LHR-92014`, `Meezan Bank Limited`, and `ClearFlow Treasury`.

### C. Contradictions & Risks Discovered
1. **Critical Security Regressions (`origin/main`):**
   - `auth.service.ts:853,933,997` allows hardcoded master passwords (`removed master password`, `removed master password`, `removed master password`, `removed master password`, `removed master password`) to log into any account.
   - `rateLimiter.middleware.ts:13,22` disables all rate limiting (`skip: () => true`).
   - `report.controller.ts:57,121` hardcodes `const isDemoClient = true;` bypassing client authorization checks on PDF reports and invoices.
2. **Local vs. Remote Divergence:** Local `main` (`9fb7cdf`) is 11 commits behind `origin/main` (`99f306e`). Commit `65e84a2` on `origin/main` overwrote the category-specific vision checkers added in `9fb7cdf`.
3. **Root `npm test` Failure:** Fails on Windows because it invokes global `python` instead of `ai-service/.venv`.
