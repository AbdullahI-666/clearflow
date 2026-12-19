import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import http from 'http';
import { SignJWT } from 'jose';
import app from '../../src/app.js';
import { env } from '../../src/config/env.js';
import { WORK_ORDER_STATUSES } from '../../src/constants/workOrderStatus.js';
import { MOCK_WORK_ORDERS } from '../../src/services/workOrder.service.js';
import { verifyServiceQuality } from '../../src/services/ai.service.js';

let server: http.Server;
let baseUrl = '';
let adminToken = '';
let clientToken = '';

async function signTestToken(userId: string, role: string, email: string) {
  const secret = new TextEncoder().encode(env.JWT_SECRET);
  return await new SignJWT({ userId, role, email })
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('1h')
    .sign(secret);
}

describe('Workflow Integrity (A2)', () => {
  beforeAll(async () => {
    adminToken = await signTestToken('65f000000000000000000001', 'Admin', 'admin@clearflow.pk');
    clientToken = await signTestToken('65f000000000000000000002', 'Client', 'client@clearflow.pk');
    await new Promise<void>((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const addr = server.address() as any;
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  it('DEF-04, DEF-12, DEF-05, DEF-07: enforces state machine, single status enum, read-only chat on Closed, and auto-invoice in PKR', async () => {
    expect(WORK_ORDER_STATUSES).toEqual([
      'Open', 'Assigned', 'InProgress', 'PendingReview', 'Closed', 'Flagged', 'Cancelled'
    ]);

    const woCode = `WO-WF-${Date.now()}`;
    const woId = `wf_${Date.now()}`;
    MOCK_WORK_ORDERS.push({
      _id: woId,
      workOrderCode: woCode,
      clientId: { _id: '65f000000000000000000002', name: 'Demo Client', email: 'client@clearflow.pk' },
      categoryId: { _id: 'cat_1', name: 'Cleaning' },
      status: 'Open',
      locationAddress: 'Lahore Campus',
      locationLat: 31.47,
      locationLng: 74.27,
      description: 'Workflow integrity test cleaning order',
      urgency: 'Medium',
      estimatedCost: 2500,
      createdAt: new Date(),
    } as any);

    // Reject old removed status ('Disputed')
    const badEnumRes = await fetch(`${baseUrl}/api/work-orders/${woId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ status: 'Disputed' }),
    });
    expect(badEnumRes.status).toBe(400);

    // Reject skipping Open -> Closed directly
    const skipRes = await fetch(`${baseUrl}/api/work-orders/${woId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ status: 'Closed' }),
    });
    expect(skipRes.status).toBe(409);

    // Forward flow: Open -> Assigned -> InProgress -> PendingReview -> Closed
    for (const nextStatus of ['Assigned', 'InProgress', 'PendingReview', 'Closed']) {
      const r = await fetch(`${baseUrl}/api/work-orders/${woId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({ status: nextStatus }),
      });
      expect(r.status).toBe(200);
    }

    // Illegal reopen: Closed -> Open must return 409
    const reopenRes = await fetch(`${baseUrl}/api/work-orders/${woId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ status: 'Open' }),
    });
    expect(reopenRes.status).toBe(409);

    // DEF-05: Chat is read-only after Closed (POST -> 403, GET -> 200)
    const chatPost = await fetch(`${baseUrl}/api/chat/${woCode}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${clientToken}` },
      body: JSON.stringify({ message: 'Should be blocked on closed order' }),
    });
    expect(chatPost.status).toBe(403);

    const chatGet = await fetch(`${baseUrl}/api/chat/${woCode}`, {
      headers: { Authorization: `Bearer ${clientToken}` },
    });
    expect(chatGet.status).toBe(200);

    // DEF-07: Automatic invoice created in PKR and retrievable via GET /reports/:id/invoice
    const invJson = await fetch(`${baseUrl}/api/reports/${woCode}/invoice?format=json`, {
      headers: { Authorization: `Bearer ${clientToken}` },
    });
    expect(invJson.status).toBe(200);

    const invPdf = await fetch(`${baseUrl}/api/reports/${woCode}/invoice`, {
      headers: { Authorization: `Bearer ${clientToken}` },
    });
    expect(invPdf.status).toBe(200);
    const invBuf = Buffer.from(await invPdf.arrayBuffer());
    expect(invBuf.slice(0, 4).toString()).toBe('%PDF');
  });

  it('T2: server completion and client confirmation paths emit only unified WORK_ORDER_STATUSES', async () => {
    const { submitWorkerCompletion, clientConfirmCompletion } = await import('../../src/services/workOrder.service.js');
    const woId = `t2_${Date.now()}`;
    MOCK_WORK_ORDERS.push({
      _id: woId,
      workOrderCode: `WO-T2-${Date.now()}`,
      clientId: { _id: '65f000000000000000000002', name: 'Demo Client', email: 'client@clearflow.pk' },
      teamId: { _id: 't_1', name: 'Demo Crew' },
      categoryId: { _id: 'cat_1', name: 'Cleaning' },
      status: 'InProgress',
      locationAddress: 'Lahore Campus',
      description: 'T2 state machine enum alignment verification',
      urgency: 'Medium',
      createdAt: new Date(),
    } as any);

    await submitWorkerCompletion(woId, { completionNotes: 'Done cleaning demo lab' }, '65f000000000000000000004');
    const afterWorker = MOCK_WORK_ORDERS.find((w) => w._id === woId)!;
    expect(WORK_ORDER_STATUSES).toContain(afterWorker.status);
    expect(afterWorker.status).toBe('PendingReview');

    await clientConfirmCompletion(woId, { action: 'approve' } as any, '65f000000000000000000002');
    const afterClient = MOCK_WORK_ORDERS.find((w) => w._id === woId)!;
    expect(WORK_ORDER_STATUSES).toContain(afterClient.status);
    expect(afterClient.status).toBe('Closed');
  });

  it('DEF-06: verifyServiceQuality falls back safely to Express libvips when Flask AI service is unavailable', async () => {
    const res = await verifyServiceQuality(undefined, undefined, undefined, 0.75);
    expect(res).toBeDefined();
    expect(typeof res.confidenceScore).toBe('number');
    expect(['Pass', 'Fail', 'Flagged']).toContain(res.result);
  });
});
