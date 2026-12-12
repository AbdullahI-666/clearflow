# ClearFlow Change Report — PB-40 & PB-41

**Date:** 2026-12-12  
**Branches:**
- `feature/PB-40-notifications-fix` (branched from `main` at `99f306e`)
- `feature/PB-41-fieldteam-approval` (branched from `feature/PB-40-notifications-fix` at `c6835eb`)

---

## 1. Change 1 (PB-40): Notifications Diagnosis & Fix

### 1.1 Diagnosis Table (Before Fix)

| Event | Who Should Be Told | Channel | Created Before Fix? | Root Cause / Gap Found |
|---|---|---|---|---|
| New service request | Admin | In-app + Email | Partial (in-app only) | No `link`, no email dispatch |
| Team assigned / admin override | Client & Field Team | In-app + Email | Partial (wrong target) | `assignment.service.ts:148` broadcast to all `roles: ['FieldTeam']` instead of assigned team members; no email |
| Work order status change | Client | In-app + Email | Partial | `workOrder.service.ts:572` only notified on `InProgress` and `Closed`; missed `Assigned`, `PendingReview`, `Flagged`, `RevisionRequired`, etc. |
| Photos uploaded & AI verification result | Client & Admin | In-app + Email | Partial (wrong target) | `workOrder.service.ts:1149` notified `Admin` and `FieldTeam` only — **Client was not notified** |
| Work order closed with report & invoice | Client | In-app + Email | Partial | No report/invoice links or email |
| New chat message | Other party | In-app + Email | **No** | `chat.service.ts:263` created no notification |
| New field team registration | Admin | In-app + Email | Partial | Generic `AccountCreated` without approval link |
| Registration approved / rejected | Applicant | In-app + Email | **No** | Approval workflow did not exist |
| Forecast / overload & SLA alerts | Admin | In-app + Email | Broken (duplicates) | `scheduler.service.ts:114` re-created SLA alerts every 15 min & passed `WO-...` string into `UUID` column; no overload alert |

### 1.2 Additional Bugs Fixed (PB-40)
- **Missing ownership check (`markRead` / `markAllRead`):** `notification.controller.ts:13` omitted `userId` and `notification.service.ts:222` updated `WHERE id=$1`. Fixed to enforce `user_id` ownership (`403 Forbidden` on cross-user read/delete).
- **Socket.IO ID mismatch:** `notification.service.ts:185` emitted `createdNotifications[0]` to all target rooms. Fixed to emit each user's own notification object to `user:${uid}`.
- **Client `localStorage` poisoning:** `vercel-notification-popover.tsx` and `NotificationList.tsx` shared `clearflow_all_notifications_read` / `clearflow_read_notifications` / `clearflow_deleted_notification_ids` globally across accounts and skipped `DELETE /api/notifications/:id` for `notif_*` IDs. Removed global `localStorage` overrides and wired `link` navigation.
- **Unified email + `EMAIL_ENABLED`:** Added `EMAIL_ENABLED` in `server/src/config/env.ts` & `server/.env.example`, and added non-throwing `sendNotificationEmail` in `server/src/services/email.service.ts`.

---

## 2. Change 2 (PB-41): Field Team Registration & Pakistani CNIC

### 2.1 Files Added / Modified
- **Migration & Schema:** `server/src/config/migrations/001_field_team_registration_approval.sql`, `server/src/config/schema.sql`
- **CNIC, Uploads & Validation:** `server/src/utils/cnic.ts`, `server/src/utils/privateUploads.ts`, `server/src/validators/fieldTeamRegistration.validator.ts`
- **Auth & Rate Limiting:** `server/src/middleware/rateLimiter.middleware.ts`, `server/src/routes/auth.routes.ts`, `server/src/validators/auth.validator.ts`, `server/src/controllers/auth.controller.ts`, `server/src/services/auth.service.ts`, `server/src/controllers/user.controller.ts`, `server/src/models/user.model.ts`
- **Admin Endpoints:** `server/src/controllers/adminFieldTeam.controller.ts`, `server/src/routes/adminFieldTeam.routes.ts`, `server/src/app.ts`
- **Frontend:** `client/src/features/auth/utils/fieldTeamValidation.ts`, `client/src/features/auth/components/RegisterForm.tsx`, `client/src/features/admin/components/FieldTeamRegistrationsPage.tsx`, `client/src/app/router.tsx`, `client/src/shared/components/layouts/DashboardLayout.tsx`, `client/src/infrastructure/api/endpoints.ts`
- **Tests:** `server/tests/unit/fieldTeamRegistration.test.ts`

### 2.2 Decisions for Confirmation
1. **Storage of new registration columns:** Added approval and profile columns directly on `users` (with `DEFAULT 'approved'` so existing accounts stay active, plus partial unique index `idx_users_cnic_unique`) instead of a separate `field_team_profiles` table, avoiding extra joins on login/auth while keeping the migration safe and idempotent.
2. **Private CNIC photo storage:** Stored uploaded JPG/PNG files (validated by magic bytes, max 5 MB) on local disk under `server/private_uploads/` (gitignored, outside `public/`) and served exclusively via admin-only `GET /api/admin/field-team-registrations/:id/files/:type`.
3. **CNIC encryption:** No existing encryption helper was found in the repository. Per instructions ("do not invent your own cryptography"), normalized 13-digit CNICs are stored with a unique index only, never logged, never returned to non-admins, and masked (`12345-*******-1`) in admin lists.

---

## 3. Test Results (Before vs. After)

| Suite | Command | Before | After |
|---|---|---:|---:|
| **Server Vitest** | `cd server && npm test` | **7 passed** (2 files) | **23 passed** (4 files: +10 `notifications.test.ts`, +6 `fieldTeamRegistration.test.ts`) |
| **Server TypeScript** | `cd server && npm run build` | Passed | **Passed** (0 errors) |
| **Client Build** | `npm --prefix client run build` | Passed (4.66s) | **Passed** (built cleanly) |
| **AI Service Pytest** | `ai-service\.venv\Scripts\python.exe -m pytest -v ai-service/tests/` | **10 passed** | **10 passed** |

---

## 4. `NOT VERIFIED` Items
- **Live Browser Screenshots (`docs/changes/screens/`):** `NOT VERIFIED` — Automated API/unit tests verified all backend flows, and `vite build` verified frontend TypeScript & bundling, but live interactive browser screenshots of the UI flows were not captured in this session.
- **GitHub Push & `gh pr create`:** `NOT VERIFIED` — `gh` CLI is not installed (`PR` descriptions written to `docs/changes/PB-40.md` and `docs/changes/PB-41.md`), and `git push` failed with `Authentication failed for 'https://github.com/AbdullahI-666/clearflow.git/'` in this non-interactive shell.
- **Live PostgreSQL Migration Execution:** `NOT VERIFIED` against a live Supabase instance because `DATABASE_URL` is not configured in local `server/.env` (tests ran against the in-memory persistence layer).
