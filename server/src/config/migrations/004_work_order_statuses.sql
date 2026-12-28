-- Migration 004: Align work_orders.status CHECK constraint with WORK_ORDER_STATUSES single source of truth
-- Explicitly targets work_orders_status_check (never LIKE '%status%', which also matches marketplace_status).
ALTER TABLE work_orders
  DROP CONSTRAINT IF EXISTS work_orders_status_check;

ALTER TABLE work_orders
  ADD CONSTRAINT work_orders_status_check
  CHECK (status IN ('Open','Assigned','InProgress','PendingReview','Closed','Flagged','Cancelled'));
