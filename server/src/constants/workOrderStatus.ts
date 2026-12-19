export const WORK_ORDER_STATUSES = [
  'Open',
  'Assigned',
  'InProgress',
  'PendingReview',
  'Closed',
  'Flagged',
  'Cancelled',
] as const;

export type WorkOrderStatus = (typeof WORK_ORDER_STATUSES)[number];

/**
 * Forward-only workflow state machine with explicit cancellation rules:
 *   Open -> Assigned | InProgress | Flagged | Cancelled
 *   Assigned -> InProgress | Flagged | Cancelled
 *   InProgress -> PendingReview | Flagged | Cancelled
 *   PendingReview -> Closed | Flagged
 *   Flagged -> PendingReview | Closed | Cancelled
 *   Closed -> [] (terminal)
 *   Cancelled -> [] (terminal)
 */
export const ALLOWED_STATUS_TRANSITIONS: Record<WorkOrderStatus, readonly WorkOrderStatus[]> = {
  Open: ['Assigned', 'InProgress', 'Flagged', 'Cancelled'],
  Assigned: ['InProgress', 'Flagged', 'Cancelled'],
  InProgress: ['PendingReview', 'Flagged', 'Cancelled'],
  PendingReview: ['Closed', 'Flagged'],
  Flagged: ['PendingReview', 'Closed', 'Cancelled'],
  Closed: [],
  Cancelled: [],
};

export function isValidStatusTransition(currentStatus: string, nextStatus: string): boolean {
  if (currentStatus === nextStatus) return true;
  const allowed = ALLOWED_STATUS_TRANSITIONS[currentStatus as WorkOrderStatus];
  if (!allowed) return false;
  return allowed.includes(nextStatus as WorkOrderStatus);
}
