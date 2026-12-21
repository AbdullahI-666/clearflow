# ClearFlow Phase 4 Deployment Guide (`DEPLOY_PHASE4.md`)

Step-by-step instructions for deploying `fix/phase4-closeout` (after merging into `main`) to **Render**, **Supabase**, and **Netlify**. Written for non-experts. **Never paste real secrets into git or chat.**

---

## 1. Render Environment Variables (Names Only)
Open **Render Dashboard → your ClearFlow backend service → Environment** and confirm these variable **names** are configured:

| Variable Name | Required? | Purpose |
|---|---|---|
| `JWT_SECRET` | **YES (server refuses to start without it)** | Signs authentication tokens. Must NOT be the old fallback value. |
| `NETLIFY_URL` | **YES** | Your exact deployed Netlify frontend origin (see Section 2). |
| `CORS_ORIGIN` | Optional (overrides default allow-list) | Comma-separated allowed browser origins (never `*`). |
| `DATABASE_URL` | YES (for Supabase Postgres) | Postgres connection string from Supabase. |
| `SUPABASE_URL` | YES | Supabase project API URL. |
| `SUPABASE_SECRET_KEY` | YES (backend only) | Supabase secret / service role key (never expose to client). |
| `SUPABASE_PUBLISHABLE_KEY` | Optional | Supabase publishable / anon key. |
| `AI_SERVICE_URL` | Recommended | URL of your deployed Flask `ai-service` (if hosted; otherwise falls back safely to Express checks). |
| `PORT` | Automatic on Render | Render sets this automatically (`3000` locally). |
| `NODE_ENV` | Recommended (`production`) | Runtime mode (`production`). |
| `EMAIL_ENABLED` | Optional (`true` / `false`) | Toggle outgoing email notifications cleanly. |
| `BREVO_API_KEY` / `BREVO_SENDER_EMAIL` / `BREVO_SENDER_NAME` | If `EMAIL_ENABLED=true` | Brevo API v3 email settings. |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_SECURE` / `SMTP_USER` / `SMTP_PASS` / `SMTP_FROM` | Optional SMTP fallback | SMTP relay settings. |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | Recommended | Image upload storage. |
| `RATE_LIMIT_GENERAL_WINDOW_MS` / `RATE_LIMIT_GENERAL_MAX` | Optional | General API limiter (defaults: `60000` ms, `300` req). |
| `RATE_LIMIT_AUTH_WINDOW_MS` / `RATE_LIMIT_AUTH_MAX` | Optional | Auth limiter (defaults: `900000` ms, `5` attempts). |
| `SCHEDULER_ENABLED` | Optional (`true` / `false`) | Background SLA/forecast scheduler toggle. |

### How to generate a strong `JWT_SECRET` (do NOT share or commit it)
Run one of these on **your own computer**, copy the output directly into Render → `JWT_SECRET`, and clear your terminal:
- **Node.js (Windows/Mac/Linux):**
  ```bash
  node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
  ```
- **OpenSSL (Mac/Linux/Git Bash):**
  ```bash
  openssl rand -base64 48
  ```

---

## 2. `NETLIFY_URL` and `CORS_ORIGIN` Rules
- Use the **exact browser origin**: `https://your-site-name.netlify.app`
- **NO trailing slash** (`https://example.netlify.app`, **NOT** `https://example.netlify.app/`).
- **NO path** (do not add `/login` or `/dashboard`).
- **Never use `*`** (the server ignores `*` and falls back to the explicit allow-list).
- If you have multiple allowed origins (for example a custom domain and a Netlify URL), separate them with commas and no extra spaces:
  `https://your-site-name.netlify.app,https://your-custom-domain.com`

---

## 3. Run `004_work_order_statuses.sql` in Supabase (Click by Click)
1. Open **Supabase Dashboard** and select your ClearFlow project.
2. In the left sidebar, click **SQL Editor**.
3. Click **New query**.
4. **Safety check first** — paste and click **Run** to confirm no existing rows hold legacy status strings:
   ```sql
   SELECT status, COUNT(*) FROM work_orders GROUP BY status ORDER BY status;
   ```
   - If you see any legacy values outside `('Open','Assigned','InProgress','PendingReview','Closed','Flagged','Cancelled')` (for example `Completed` or `PendingClientConfirmation`), migrate them first inside the SQL Editor after reviewing them (e.g., `UPDATE work_orders SET status = 'Closed' WHERE status = 'Completed';`).
5. Copy the entire contents of `server/src/config/migrations/004_work_order_statuses.sql` from this repository:
   ```sql
   DO $$
   DECLARE
     con_name text;
   BEGIN
     SELECT c.conname INTO con_name
     FROM pg_constraint c
     JOIN pg_class t ON c.conrelid = t.oid
     WHERE t.relname = 'work_orders' AND c.contype = 'c' AND pg_get_constraintdef(c.oid) LIKE '%status%';

     IF con_name IS NOT NULL THEN
       EXECUTE format('ALTER TABLE work_orders DROP CONSTRAINT %I', con_name);
     END IF;
   END $$;

   ALTER TABLE work_orders
     ADD CONSTRAINT work_orders_status_check
     CHECK (status IN ('Open','Assigned','InProgress','PendingReview','Closed','Flagged','Cancelled'));
   ```
6. Paste into a fresh SQL Editor tab and click **Run**. You should see `Success. No rows returned`.
7. Verify the constraint exists by running:
   ```sql
   SELECT conname, pg_get_constraintdef(oid)
   FROM pg_constraint
   WHERE conrelid = 'work_orders'::regclass AND contype = 'c';
   ```

---

## 4. Redeploy on Render
1. Merge the Phase 4 PR into `main` on GitHub.
2. Open **Render Dashboard → ClearFlow backend service**.
3. Click **Manual Deploy → Clear build cache & deploy** (or wait for auto-deploy if enabled).
4. Watch the **Logs** tab until you see:
   - No `CRITICAL SECURITY ERROR: JWT_SECRET must be set...` message.
   - The server ready banner and live status.

---

## 5. Post-Deploy Verification Checks
1. **Health check:** Open `https://clearflow-bcab.onrender.com/api/health` in a browser. Expect **HTTP 200** with `"status":"healthy"`.
2. **One live login from Netlify:** Open your live Netlify URL, log in with a real (non-removed) account password, and verify the browser DevTools Network tab shows no CORS error.
3. **API verification suite (from your local repo root):**
   ```bash
   CLEARFLOW_API_URL=https://clearflow-bcab.onrender.com/api npm run verify:phase4
   ```
   *(PowerShell:)*
   ```powershell
   $env:CLEARFLOW_API_URL='https://clearflow-bcab.onrender.com/api'; npm run verify:phase4
   ```
   - Optional: set `DEMO_ADMIN_EMAIL` and `DEMO_ADMIN_PASSWORD` (or `DEMO_ADMIN_TOKEN`) to also run TC-06, TC-08, TC-15, and TC-16.
   - Note: `TC-02` intentionally triggers the 5-attempt auth lockout (`429`), so wait 15 minutes (or redeploy/restart) if you need to immediately re-test login from the same IP.

---

## 6. Rollback Steps
1. **Render backend rollback:** Open **Render Dashboard → Events / Deploys**, locate the previous green deploy before Phase 4, and click **Rollback to this deploy**.
2. **Database constraint rollback (only if reverting to legacy code that wrote old statuses):**
   ```sql
   ALTER TABLE work_orders DROP CONSTRAINT IF EXISTS work_orders_status_check;
   -- Re-add the previous constraint definition captured in Section 3 step 7 if needed.
   ```
3. **Git revert (if merged to `main`):** Do not force-push `main`; instead create a revert commit/PR:
   ```bash
   git checkout main
   git pull origin main
   git revert -m 1 <merge-commit-hash>
   ```
