# PR: fix/security-hardening — Resolve DEF-01, DEF-02, DEF-03, DEF-08, DEF-09, DEF-10, DEF-11

**Branch:** `fix/security-hardening`  
**Base:** `main` (`300260e`)  
**Commits:** `6d8fdd5`, `c6fe46d`  
**PR Creation Status:** `NOT VERIFIED – gh CLI not installed`

## Summary of Changes
- **DEF-01:** Removed all hardcoded master password bypasses (`auth.service.ts:1056,1136,1201`).
- **DEF-02 / DEF-03:** Enabled `generalLimiter` and `authLimiter` (env-configurable, skip only when `NODE_ENV=test` without `ENABLE_RATE_LIMIT_IN_TEST=true`) and added 15-minute in-memory/DB account lockout on the 5th failed login attempt (`429`).
- **DEF-10:** Replaced wildcard `*` CORS with an explicit allow-list (`localhost` dev origins + `NETLIFY_URL` / `CORS_ORIGIN`).
- **DEF-11:** Server now exits with code `1` if `JWT_SECRET` is missing or equals the legacy fallback outside `NODE_ENV=test`.
- **DEF-08 / DEF-09:** Removed invented ISO 9001, NTN, PRA, Meezan Bank, and Treasury claims from `pdf.service.ts`; updated `ai.service.ts:13` comment to `PKR/kg`.
- Added unit test suite `server/tests/unit/securityHardening.test.ts` (4/4 passing).
