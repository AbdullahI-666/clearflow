# PR: fix/workflow-integrity — Resolve DEF-04, DEF-05, DEF-06, DEF-07, DEF-12, DEF-13

**Branch:** `fix/workflow-integrity`  
**Base:** `fix/security-hardening` (`c6fe46d`)  
**Commits:** `d9f38bd`, `3d59172`  
**PR Creation Status:** `NOT VERIFIED – gh CLI not installed`

## Summary of Changes
- **DEF-04 / DEF-12:** Added single source of truth `server/src/constants/workOrderStatus.ts` (7 statuses matching `schema.sql` and migration `004_work_order_statuses.sql`) and enforced forward-only transitions (`Closed`/`Cancelled` terminal, illegal moves return `409`).
- **DEF-05:** `POST /api/chat/:workOrderId` now rejects messages on `Closed`/`Cancelled` orders with `403` while `GET` history remains readable (`200`).
- **DEF-06:** `verifyServiceQuality` in `server/src/services/ai.service.ts` calls Flask `POST ${env.AI_SERVICE_URL}/verify` (5s timeout) with logged fallback to Express `libvips`.
- **DEF-07:** Closing a work order auto-creates a `PKR` invoice; `GET /api/reports/:id/invoice` matches `work_order_code` (`200` JSON & `%PDF`).
- **DEF-13:** Added cross-platform `scripts/run_tests.mjs` for root `npm test` (Vitest + client `oxlint` + `ai-service/.venv` pytest) and removed 6 broken `server/test_*.cjs` scripts.
- Added `server/tests/unit/workflowIntegrity.test.ts` (2/2 passing) and updated `notifications.test.ts` Events 3 & 5 to step through valid forward transitions.
