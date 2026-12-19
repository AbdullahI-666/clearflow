-- Migration 004: Align work_orders.status CHECK constraint with WORK_ORDER_STATUSES single source of truth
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
