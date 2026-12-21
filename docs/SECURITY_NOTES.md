# ClearFlow Security Notes (`SECURITY_NOTES.md`)

> **Important:** This file intentionally contains **no secret values, no partial passwords, no tokens, and no API keys**. Only filenames and remediation instructions are listed.

## 1. Current Working-Tree Status
- The removed master password bypasses were deleted from runtime code (`6d8fdd5`, `bdd71e2`).
- The final working-tree scan on `fix/phase4-closeout` checks for every removed master password literal across tracked/source/evidence files (counts only; see G10 final report).
- Demo and verification scripts (`scripts/seed_demo.mjs`, `scripts/verify_phase4.mjs`, `scripts/capture_screenshots.mjs`) read credentials strictly from environment variables (see `.env.demo.example`).

## 2. Historical Files Containing Removed Master Passwords (22 Files)
An earlier `git log -S` audit (run without printing values and without rewriting history) found that the following **22 files** contained at least one removed master password literal in earlier commits on this repository:

1. `ClearFlow_Project_Facts.md`
2. `README.md`
3. `client/src/features/auth/components/LoginForm.tsx`
4. `client/src/features/operations/components/OperationsManagement.tsx`
5. `scripts/e2e-audit-suite.mjs`
6. `scripts/test-admin-full-crud.mjs`
7. `scripts/test-enterprise-admin-suite.mjs`
8. `scripts/test-registration-dashboards.mjs`
9. `scripts/test-three-admins.mjs`
10. `scripts/test-username-login-and-wording.mjs`
11. `scripts/test-wallet-points-sync.mjs`
12. `server/src/controllers/user.controller.ts`
13. `server/src/seeds/demo.seed.ts`
14. `server/src/services/auth.service.ts`
15. `server/test_admin_f19_f28.cjs`
16. `server/test_ai_f29_f33.cjs`
17. `server/test_auth_f01_f05.cjs`
18. `server/test_auth_f01_f05.js`
19. `server/test_client_f06_f11.cjs`
20. `server/test_fieldteam_f12_f18.cjs`
21. `server/test_realtime_pdf_security_f34_f39.cjs`
22. `server/tests/unit/securityHardening.test.ts`

## 3. What Must Be Rotated Immediately
Assume any secret or password ever committed to git history is compromised:
1. **Demo & team account passwords:** Change the password for every real Admin, Client, and Field Team account stored in Supabase (never reuse any removed master password).
2. **`JWT_SECRET` (Render):** Generate a brand-new random 48-byte secret and update Render Environment (invalidates all previously issued JWTs).
3. **Email credentials (Brevo / SMTP):** Rotate `BREVO_API_KEY` (and `SMTP_PASS` if used) if previously shared in chat, logs, or screenshots.
4. **Database / Supabase keys:** Rotate `SUPABASE_DB_PASSWORD` / `DATABASE_URL` and `SUPABASE_SECRET_KEY` if ever shared outside the host dashboard.
5. **Cloudinary secret:** Rotate `CLOUDINARY_API_SECRET` if ever exposed.

## 4. Remediation Options for Git History

### Option A — Rotate Credentials and Keep History Intact (Recommended for FYP Deadline)
- **Why:** Rewriting git history changes every commit hash, breaks references in your FYP Phase 3/4 reports, Jira links, and open PRs, and requires force-pushing. Once every real password and token is rotated, the old literals in git history can no longer authenticate anything (and `auth.service.ts` rejects them).
- **Steps:**
  1. Complete all rotations in Section 3.
  2. Confirm `NODE_ENV=production` and `JWT_SECRET` are set in Render.
  3. Enable GitHub Secret Scanning / Push Protection under **Repo Settings → Code security** if available.

### Option B — Rewrite Git History with `git filter-repo` (Do NOT Run Unless Team Approves)
> **Warning:** This agent did **NOT** run these commands and did **NOT** rewrite history. Running them rewrites every commit SHA, invalidates existing clones/PRs, and requires a coordinated force-push. Make a full offline backup bundle first.

If the team decides to scrub literals from git history after graduation/submission:
1. Install `git-filter-repo`:
   ```bash
   pip install git-filter-repo
   ```
2. Create a **fresh mirror clone** (never rewrite directly in your active working copy) and a backup bundle:
   ```bash
   git bundle create clearflow-backup.bundle --all
   git clone --mirror https://github.com/AbdullahI-666/clearflow.git clearflow-mirror.git
   cd clearflow-mirror.git
   ```
3. Create a local file named `replacements.txt` **outside the repo** (delete it right after!) listing one rule per line in the format:
   ```text
   <EXACT_OLD_LITERAL>==>REMOVED_SECRET
   ```
4. Run `git filter-repo`:
   ```bash
   git filter-repo --replace-text ../replacements.txt
   ```
5. Verify no literals remain, then have the repo owner force-push (only with team agreement and un-protecting `main` temporarily if required):
   ```bash
   git push --force --all
   git push --force --tags
   ```
6. Delete `replacements.txt`, ask every teammate to re-clone fresh, and still rotate every credential in Section 3 (GitHub caches/forks may retain old commits until garbage-collected by GitHub Support).
