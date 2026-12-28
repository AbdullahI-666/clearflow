const json200 = (description: string) => ({
  '200': { description, content: { 'application/json': { schema: { type: 'object' } } } },
});
const authErr = { '401': { description: 'Unauthorized' }, '403': { description: 'Forbidden' } };
const idParam = (name = 'id', desc = 'Resource ID or work order code') => ([
  { name, in: 'path', required: true, schema: { type: 'string' }, description: desc },
]);

export const openApiPaths: Record<string, any> = {
  // Health
  '/api/health': {
    get: { tags: ['Health'], summary: 'Service health check', security: [], responses: json200('Server is healthy') },
  },

  // Auth (auth.routes.ts)
  '/api/auth/register': {
    post: { tags: ['Auth'], summary: 'Register Client or FieldTeam (supports CNIC multipart upload)', security: [], responses: { '201': { description: 'Registered' }, '400': { description: 'Validation error' }, '409': { description: 'Duplicate email or CNIC' }, '429': { description: 'Rate limited' } } },
  },
  '/api/auth/login': {
    post: { tags: ['Auth'], summary: 'Authenticate user and issue JWT or 2FA code', security: [], responses: { ...json200('Authenticated or 2FA required'), '401': { description: 'Invalid credentials' }, '403': { description: 'Pending/rejected/suspended account' }, '429': { description: 'Locked out / rate limited' } } },
  },
  '/api/auth/oauth': {
    post: { tags: ['Auth'], summary: 'OAuth login or registration', security: [], responses: json200('Authenticated') },
  },
  '/api/auth/oauth/google/url': {
    get: { tags: ['Auth'], summary: 'Get Google OAuth authorization URL', security: [], responses: json200('OAuth URL returned') },
  },
  '/api/auth/oauth/google/callback': {
    post: { tags: ['Auth'], summary: 'Handle Google OAuth callback', security: [], responses: json200('OAuth session created') },
  },
  '/api/auth/oauth/apple/url': {
    get: { tags: ['Auth'], summary: 'Get Apple Sign-In authorization URL', security: [], responses: json200('OAuth URL returned') },
  },
  '/api/auth/oauth/apple/callback': {
    post: { tags: ['Auth'], summary: 'Handle Apple Sign-In callback', security: [], responses: json200('OAuth session created') },
  },
  '/api/auth/verify-login-code': {
    post: { tags: ['Auth'], summary: 'Verify 4-digit 2FA login security code', security: [], responses: json200('JWT issued') },
  },
  '/api/auth/resend-login-code': {
    post: { tags: ['Auth'], summary: 'Resend 4-digit 2FA login code', security: [], responses: json200('Code resent') },
  },
  '/api/auth/me': {
    get: { tags: ['Auth'], summary: 'Get current authenticated user profile', responses: { ...json200('Current user'), ...authErr } },
  },
  '/api/auth/verify-email/{token}': {
    get: { tags: ['Auth'], summary: 'Verify email via token link', security: [], parameters: idParam('token', 'Email verification token'), responses: json200('Email verified') },
  },
  '/api/auth/verify-code': {
    post: { tags: ['Auth'], summary: 'Verify account email with 4-digit code', security: [], responses: json200('Email verified') },
  },
  '/api/auth/forgot-password': {
    post: { tags: ['Auth'], summary: 'Request password reset code', security: [], responses: json200('Reset code dispatched') },
  },
  '/api/auth/verify-reset-code': {
    post: { tags: ['Auth'], summary: 'Validate password reset code', security: [], responses: json200('Code valid') },
  },
  '/api/auth/reset-password': {
    post: { tags: ['Auth'], summary: 'Reset password using verified code', security: [], responses: json200('Password updated') },
  },
  '/api/auth/reset-password/{token}': {
    post: { tags: ['Auth'], summary: 'Reset password using token', security: [], parameters: idParam('token'), responses: json200('Password updated') },
  },
  '/api/auth/resend-verification': {
    post: { tags: ['Auth'], summary: 'Resend email verification code', security: [], responses: json200('Verification resent') },
  },
  '/api/auth/code-hint': {
    get: { tags: ['Auth'], summary: 'Retrieve verification code hint (non-production/demo aid)', security: [], responses: json200('Hint returned') },
  },

  // Work Orders (workOrder.routes.ts)
  '/api/work-orders': {
    post: { tags: ['Work Orders'], summary: 'Create service request and trigger auto-assignment', responses: { '201': { description: 'Created (Assigned if matching team available)' }, '400': { description: 'Validation error' }, ...authErr } },
    get: { tags: ['Work Orders'], summary: 'List work orders scoped by caller role', responses: { ...json200('Paginated work orders'), ...authErr } },
  },
  '/api/work-orders/categories': {
    get: { tags: ['Work Orders'], summary: 'List available service categories', responses: json200('Category list') },
  },
  '/api/work-orders/{id}': {
    get: { tags: ['Work Orders'], summary: 'Get work order details', parameters: idParam(), responses: { ...json200('Work order detail'), '404': { description: 'Not found' } } },
    put: { tags: ['Work Orders'], summary: 'Admin update work order', parameters: idParam(), responses: { ...json200('Updated'), ...authErr } },
    delete: { tags: ['Work Orders'], summary: 'Admin delete work order', parameters: idParam(), responses: { ...json200('Deleted'), ...authErr } },
  },
  '/api/work-orders/{id}/status': {
    patch: { tags: ['Work Orders'], summary: 'Transition work order status via forward-only state machine', parameters: idParam(), responses: { ...json200('Status updated (auto-creates PKR invoice on Closed)'), '400': { description: 'Invalid status enum' }, '409': { description: 'Illegal state transition' } } },
  },
  '/api/work-orders/{id}/accept': {
    post: { tags: ['Work Orders'], summary: 'Field team accepts assigned/open job', parameters: idParam(), responses: json200('Accepted') },
  },
  '/api/work-orders/{id}/reject': {
    post: { tags: ['Work Orders'], summary: 'Decline job — returns order to Open, clears team, excludes declining team from autoAssign, notifies Client & Admin', parameters: idParam(), responses: { ...json200('Returned to Open for reassignment'), '409': { description: 'Cannot decline in current status' } } },
  },
  '/api/work-orders/{id}/progress': {
    patch: { tags: ['Work Orders'], summary: 'Update work progress percentage and stage', parameters: idParam(), responses: json200('Progress updated') },
  },
  '/api/work-orders/{id}/assign': {
    patch: { tags: ['Work Orders'], summary: 'Admin manual assignment override', parameters: idParam(), responses: { ...json200('Assigned'), ...authErr } },
  },
  '/api/work-orders/{id}/images/before': {
    post: { tags: ['Work Orders'], summary: 'Upload before-service photo', parameters: idParam(), responses: json200('Uploaded') },
  },
  '/api/work-orders/{id}/images/after': {
    post: { tags: ['Work Orders'], summary: 'Upload after-service photo and run AI verification', parameters: idParam(), responses: json200('Uploaded and verified') },
  },
  '/api/work-orders/{id}/client-feedback': {
    post: { tags: ['Work Orders'], summary: 'Submit client feedback', parameters: idParam(), responses: json200('Feedback recorded') },
  },
  '/api/work-orders/{id}/submit-completion': {
    post: { tags: ['Work Orders'], summary: 'Field team submits completion (transitions to PendingReview)', parameters: idParam(), responses: json200('PendingReview') },
  },
  '/api/work-orders/{id}/confirm-completion': {
    post: { tags: ['Work Orders'], summary: 'Client confirms completion (Closed) or requests revision (Flagged)', parameters: idParam(), responses: json200('Confirmed or flagged') },
  },
  '/api/work-orders/{id}/admin-inspection': {
    post: { tags: ['Work Orders'], summary: 'Admin inspection decision', parameters: idParam(), responses: { ...json200('Inspection logged'), ...authErr } },
  },
  '/api/work-orders/{id}/rating': {
    post: { tags: ['Work Orders'], summary: 'Submit client star rating (1–5)', parameters: idParam(), responses: json200('Rating submitted') },
  },

  // Field Team Registrations (adminFieldTeam.routes.ts)
  '/api/admin/field-team-registrations': {
    get: { tags: ['Field Team Registrations (PB-41)'], summary: 'List field team registrations by status (CNIC masked)', responses: { ...json200('Masked registration list'), ...authErr } },
  },
  '/api/admin/field-team-registrations/pending-count': {
    get: { tags: ['Field Team Registrations (PB-41)'], summary: 'Count pending registrations for admin badge', responses: { ...json200('Pending count'), ...authErr } },
  },
  '/api/admin/field-team-registrations/{id}': {
    get: { tags: ['Field Team Registrations (PB-41)'], summary: 'Get applicant full details (Admin only)', parameters: idParam(), responses: { ...json200('Full applicant details'), ...authErr } },
  },
  '/api/admin/field-team-registrations/{id}/files/{type}': {
    get: { tags: ['Field Team Registrations (PB-41)'], summary: 'Stream private CNIC/profile image (Admin only)', parameters: [...idParam(), { name: 'type', in: 'path', required: true, schema: { type: 'string', enum: ['cnicFront', 'cnicBack', 'profilePhoto'] } }], responses: { '200': { description: 'Private image binary' }, ...authErr } },
  },
  '/api/admin/field-team-registrations/{id}/approve': {
    post: { tags: ['Field Team Registrations (PB-41)'], summary: 'Approve pending field team registration', parameters: idParam(), responses: { ...json200('Approved and applicant notified'), ...authErr } },
  },
  '/api/admin/field-team-registrations/{id}/reject': {
    post: { tags: ['Field Team Registrations (PB-41)'], summary: 'Reject registration with required reason', parameters: idParam(), responses: { ...json200('Rejected with reason'), ...authErr } },
  },

  // Notifications (notification.routes.ts)
  '/api/notifications': {
    get: { tags: ['Notifications (PB-40)'], summary: 'List caller notifications', responses: { ...json200('Notification list'), ...authErr } },
  },
  '/api/notifications/unread-count': {
    get: { tags: ['Notifications (PB-40)'], summary: 'Get unread notification count', responses: { ...json200('Unread count'), ...authErr } },
  },
  '/api/notifications/read-all': {
    patch: { tags: ['Notifications (PB-40)'], summary: 'Mark all caller notifications as read', responses: { ...json200('All marked read'), ...authErr } },
  },
  '/api/notifications/{id}/read': {
    patch: { tags: ['Notifications (PB-40)'], summary: 'Mark single notification read (owner only)', parameters: idParam(), responses: { ...json200('Marked read'), ...authErr } },
  },
  '/api/notifications/{id}': {
    delete: { tags: ['Notifications (PB-40)'], summary: 'Delete notification (owner only)', parameters: idParam(), responses: { ...json200('Deleted'), ...authErr } },
  },

  // Reports (report.routes.ts)
  '/api/reports/worker-monthly/pdf': {
    get: { tags: ['Reports'], summary: 'Download monthly worker report PDF', responses: { '200': { description: 'PDF stream' }, ...authErr } },
  },
  '/api/reports/{id}/pdf': {
    get: { tags: ['Reports'], summary: 'Download work order completion report PDF', parameters: idParam(), responses: { '200': { description: 'PDF stream' }, '404': { description: 'Not found' } } },
  },
  '/api/reports/{id}/invoice': {
    get: { tags: ['Reports'], summary: 'Download PKR invoice PDF (or JSON with ?format=json)', parameters: idParam(), responses: { '200': { description: 'PDF or JSON invoice' }, '404': { description: 'Not found' } } },
  },

  // Invoices (invoice.routes.ts)
  '/api/invoices': {
    get: { tags: ['Invoices'], summary: 'List invoices scoped by caller role', responses: { ...json200('Invoice list'), ...authErr } },
    post: { tags: ['Invoices'], summary: 'Create invoice (Admin)', responses: { '201': { description: 'Invoice created' }, ...authErr } },
  },
  '/api/invoices/{id}': {
    get: { tags: ['Invoices'], summary: 'Get invoice by ID', parameters: idParam(), responses: json200('Invoice details') },
    put: { tags: ['Invoices'], summary: 'Update invoice (Admin)', parameters: idParam(), responses: json200('Updated') },
    delete: { tags: ['Invoices'], summary: 'Delete invoice', parameters: idParam(), responses: json200('Deleted') },
  },
  '/api/invoices/{id}/pdf': {
    get: { tags: ['Invoices'], summary: 'Download invoice PDF', parameters: idParam(), responses: { '200': { description: 'PDF stream' } } },
  },
  '/api/invoices/{id}/status': {
    patch: { tags: ['Invoices'], summary: 'Update invoice status (Admin)', parameters: idParam(), responses: json200('Status updated') },
  },

  // Analytics (analytics.routes.ts)
  '/api/analytics': {
    get: { tags: ['Analytics'], summary: 'Admin KPIs, category mix, and order volume', responses: { ...json200('Dashboard analytics'), ...authErr } },
  },
  '/api/analytics/predict': {
    get: { tags: ['Analytics'], summary: '7-day workload forecast via Flask /predict with Express fallback (includes source & method)', responses: { ...json200('Forecast with source=flask|fallback'), ...authErr } },
  },
  '/api/analytics/teams': {
    get: { tags: ['Analytics'], summary: 'Team performance metrics (Admin)', responses: { ...json200('Team stats'), ...authErr } },
  },
  '/api/analytics/zones': {
    get: { tags: ['Analytics'], summary: 'Zone demand breakdown (Admin)', responses: { ...json200('Zone demand'), ...authErr } },
  },
  '/api/analytics/export': {
    get: { tags: ['Analytics'], summary: 'Export analytics CSV (Admin)', responses: { '200': { description: 'CSV download' }, ...authErr } },
  },

  // AI (ai.routes.ts)
  '/api/ai/verify': {
    post: { tags: ['AI'], summary: 'Verify before/after photos via Flask /verify (5s timeout) with Flagged Express fallback', responses: { ...json200('Verification result with source=flask|fallback'), ...authErr } },
  },
  '/api/ai/verification/{workOrderId}': {
    get: { tags: ['AI'], summary: 'Get AI verification audit log for work order', parameters: idParam('workOrderId'), responses: { ...json200('Verification log'), '404': { description: 'Not found' } } },
  },
  '/api/ai/forecast': {
    get: { tags: ['AI'], summary: '7-day predictive workload forecast (Admin)', responses: { ...json200('Forecast'), ...authErr } },
  },
  '/api/ai/dispatch-recommendations/{id}': {
    get: { tags: ['AI'], summary: 'Smart dispatch candidate rankings (Admin)', parameters: idParam(), responses: { ...json200('Candidate rankings'), ...authErr } },
  },
  '/api/ai/anomalies': {
    get: { tags: ['AI'], summary: 'Operational anomaly detection (Admin)', responses: { ...json200('Anomaly list'), ...authErr } },
  },
  '/api/ai/waste/estimate': {
    post: { tags: ['AI'], summary: 'Estimate waste recycling & environmental impact (PKR/kg)', responses: json200('Waste estimate') },
  },
};
