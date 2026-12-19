import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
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
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('flask_down'));
    try {
      const res: any = await verifyServiceQuality(undefined, 'https://example.com/a.jpg', 'https://example.com/b.jpg', 0.75);
      expect(res).toBeDefined();
      expect(res.source).toBe('fallback');
      expect(typeof res.confidenceScore).toBe('number');
      expect(['Pass', 'Fail', 'Flagged']).toContain(res.result);
    } finally {
      fetchSpy.mockRestore();
    }
  });

  it('T4: verifyServiceQuality returns source="flask" when Flask /verify succeeds', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          result: 'Pass',
          confidenceScore: 0.96,
          cleanProbability: 0.96,
          modelVersion: 'clearflow-cv-v1.0',
          processingTimeMs: 42,
          details: { duplicate: false, changeScore: 0.55, reason: 'Mock Flask clean pass' },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );
    try {
      const res: any = await verifyServiceQuality(undefined, 'https://example.com/a.jpg', 'https://example.com/b.jpg', 0.75);
      expect(res.source).toBe('flask');
      expect(res.result).toBe('Pass');
      expect(res.confidenceScore).toBe(0.96);
    } finally {
      fetchSpy.mockRestore();
    }
  });

  it('T4: generateWorkloadForecast returns source="flask" when Flask /predict succeeds and source="fallback" when down', async () => {
    const { generateWorkloadForecast } = await import('../../src/services/ai.service.js');

    const okSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          modelVersion: 'clearflow-forecaster-v1.0',
          method: 'forecaster_v1',
          overallConfidence: 0.85,
          dataPointsUsed: 7,
          forecast: Array.from({ length: 7 }, (_, i) => ({
            date: `2026-12-${String(20 + i).padStart(2, '0')}`,
            dayOfWeek: 'Monday',
            predictedRequests: 35,
            recommendedStaff: 8,
            confidence: 0.85,
          })),
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );
    try {
      const flaskFc: any = await generateWorkloadForecast();
      expect(flaskFc.source).toBe('flask');
      expect(flaskFc.forecast).toHaveLength(7);
      expect(flaskFc.method).toBe('forecaster_v1');
    } finally {
      okSpy.mockRestore();
    }

    const downSpy = vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('ECONNREFUSED'));
    try {
      const fallbackFc: any = await generateWorkloadForecast();
      expect(fallbackFc.source).toBe('fallback');
      expect(fallbackFc.forecast).toHaveLength(7);
      expect(fallbackFc.model).toContain('Fallback');
    } finally {
      downSpy.mockRestore();
    }
  });
});
