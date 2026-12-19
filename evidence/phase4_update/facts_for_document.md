# Facts for Phase 4 Document (Repository-Verified)

**Generated:** 2026-12-19 | **Head Commit:** `3d59172` (`fix/workflow-integrity`)

## 1. Netlify URL
- **`NOT VERIFIED – the team must supply`**
- Checked `README.md:341` (`- **Frontend:** Netlify (netlify.toml)`), `server/.env.example:6` (`NETLIFY_URL=` empty), and `server/src/config/env.ts:15` (reads `process.env.NETLIFY_URL`). No concrete `*.netlify.app` URL is stored in the repository.

## 2. First, Idea-Defence-Era, and Last Commits (per Author)
Source: `git log --format='%h | %an | %ad | %s' --date=short`
- **First commit:** `a58ae6f | Abdullah Ikram | 2026-09-14 | Initial commit - ClearFlow FMS Unified Monorepo`
- **Idea-Defence / Phase 1–2 era:** `a58ae6f` & `eff195c` (2026-09-14, Abdullah Ikram)
- **Last commit:** `3d59172 | Abdullah Ikram | 2026-12-19 | test(workflow): add unified root test runner, workflow unit tests, remove broken legacy cjs scripts`
- **Per author (`git shortlog -sne --all`):**
  - Abdullah Ikram: **28** commits (24 before Part A + 4 new commits on `fix/security-hardening` & `fix/workflow-integrity`)
  - Ahsan Khalid: **11** commits

## 3. Commit Counts per Sprint Window
- Sprint 1–8 / Initial (14 Sep 2026): **2** commits (Abdullah Ikram: 2)
- Sprint 9 (19 Oct – 2 Nov 2026): **6** commits (`2026-10-19`: 1, `2026-10-26`: 3, `2026-10-28`: 1, `2026-11-02`: 1)
- Sprint 10 (24 Nov 2026): **11** commits (`2026-11-24`: 11)
- Sprint 11 (from 1 Dec 2026, incl. Part A): **20** commits (`2026-12-12`: 9, `2026-12-13`: 6, `2026-12-14`: 1, `2026-12-18`: 2, `2026-12-19`: 2)
- **Total:** **39** commits.

## 4. Jira Board Creation Date, Sprint 11/12 Dates, and PB-40 / PB-41 Story Points
- **Jira board creation date & Sprint 11/12 exact dates:** `NOT VERIFIED – the team must supply` (not present in repository).
- **PB-40 & PB-41 story points (from `README.md:382-383`):**
  - **PB-40** ("Notifications reliable for all events", Epic: Notifications): **8 story points**
  - **PB-41** ("Field team registration with admin approval and CNIC verification", Epic: User Management): **13 story points**

## 5. Environment Variable Names Required After Security Fixes (No Values)
Source: `server/.env.example` & `server/src/config/env.ts`
- **Required outside `NODE_ENV=test`:** `JWT_SECRET` (server exits with code `1` if missing or set to old fallback string)
- **Core / Security / CORS / Rate Limits:** `PORT`, `NODE_ENV`, `JWT_EXPIRES_IN`, `CORS_ORIGIN`, `NETLIFY_URL`, `RATE_LIMIT_GENERAL_WINDOW_MS`, `RATE_LIMIT_GENERAL_MAX`, `RATE_LIMIT_AUTH_WINDOW_MS`, `RATE_LIMIT_AUTH_MAX`
- **Services & Features:** `AI_SERVICE_URL`, `EMAIL_ENABLED`, `SCHEDULER_ENABLED`, `TIMEZONE`, `APP_URL`
- **Database / Storage:** `DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- **Email / OAuth (optional):** `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, `BREVO_SENDER_NAME`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `SENDGRID_API_KEY`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`, `APPLE_CLIENT_ID`, `APPLE_TEAM_ID`, `APPLE_KEY_ID`, `APPLE_PRIVATE_KEY`, `APPLE_REDIRECT_URI`

## 6. Swagger Path & REST Route Handler Count
- **Swagger UI path:** `/api-docs` (`server/src/app.ts:85`)
- **REST route handlers:** **145** (`router.(get|post|put|patch|delete)(` across 16 files in `server/src/routes/*.ts`)

## 7. Final Test Totals, Defect Counts, and Feature Status Changes
- **Tests:** Server Vitest **29/29 passed**, AI Service pytest **10/10 passed**, Client oxlint **0 errors** (631 warnings across 135 files), Root `npm test` **exited 0**.
- **Defects (`defects_after.csv`):** **13 Fixed / 0 Open** (`DEF-01` through `DEF-13`).
- **Feature Status Upgrades from Part A:**
  - `F-01` (Auth), `F-04` (Rate Limiting), `F-05` (Password Hashing & JWT), `F-14` (Status Transitions & Enum), `F-29` (AI Verify Express -> Flask call), `F-31` (Auto-invoice PKR + truthful PDFs), `F-34` (Chat read-only after closure), `F-37` (CORS allow-list) all upgraded from `Partially Implemented` to **`Complete`** (live API verified).
  - Note: `F-26` (Express `/api/analytics/predict` calling Flask `forecaster_v1`) remains wired to Express internal slope/intercept; Flask `/predict` verified directly on `:5001`.
