import { describe, it, expect, beforeEach, afterAll, beforeAll, vi } from 'vitest';
import http from 'http';
import { SignJWT } from 'jose';
import app from '../../src/app.js';
import { env } from '../../src/config/env.js';
import * as notifService from '../../src/services/notification.service.js';
import * as woService from '../../src/services/workOrder.service.js';
import * as assignmentService from '../../src/services/assignment.service.js';
import * as chatService from '../../src/services/chat.service.js';
import { scheduler } from '../../src/services/scheduler.service.js';
import { EMAIL_DELIVERY_LOGS, sendNotificationEmail } from '../../src/services/email.service.js';
import { IN_MEMORY_USERS } from '../../src/services/auth.service.js';
import { DEFAULT_TEAMS_DATA } from '../../src/controllers/team.controller.js';

const CLIENT_ID = '65f000000000000000000002';
const FIELD_ID = '65f000000000000000000004';
const ADMIN_ID = '65f000000000000000000001';
const OTHER_CLIENT_ID = '65f000000000000000000099';

let server: http.Server;
let baseUrl = '';

async function signTestToken(userId: string, role: string, email: string) {
  const secret = new TextEncoder().encode(env.JWT_SECRET);
  return await new SignJWT({ userId, role, email })
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('1h')
    .sign(secret);
}

describe('PB-40 Notifications System', () => {
  beforeAll(async () => {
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

  beforeEach(() => {
    notifService.IN_MEMORY_NOTIFS.length = 0;
    EMAIL_DELIVERY_LOGS.length = 0;
    env.EMAIL_ENABLED = false;
  });

  it('Event 1: New service request notifies Admin and not unrelated Client', async () => {
    const wo = await woService.create(
      CLIENT_ID,
      {
        categoryId: 'Cleaning',
        locationAddress: 'Block A, Lahore',
        description: 'Deep cleaning needed for science hall corridor',
        urgency: 'Medium',
      },
      'Demo Client'
    );

    const adminNotifs = await notifService.getByUser(ADMIN_ID);
    const otherClientNotifs = await notifService.getByUser(OTHER_CLIENT_ID);

    expect(adminNotifs.some((n) => n.type === 'NewRequest' && n.metadata?.workOrderCode === wo.workOrderCode)).toBe(true);
    expect(otherClientNotifs.some((n) => n.metadata?.workOrderCode === wo.workOrderCode)).toBe(false);
  });

  it('Event 2: Admin assignment override notifies Client and assigned FieldTeam member', async () => {
    const teamId = '65f000000000000000000301';
    DEFAULT_TEAMS_DATA.push({
      _id: teamId,
      name: 'Alpha Field Crew',
      isActive: true,
      members: [{ _id: FIELD_ID, name: 'Assigned Tech' }],
    });
    const wo = woService.MOCK_WORK_ORDERS[0];
    await assignmentService.override(wo._id, teamId, ADMIN_ID, 'Priority dispatch');

    const clientNotifs = await notifService.getByUser(String(wo.clientId?._id || wo.clientId));
    const fieldNotifs = await notifService.getByUser(FIELD_ID);
    const otherFieldNotifs = await notifService.getByUser('65f000000000000000000098');

    expect(clientNotifs.some((n) => n.type === 'NewAssignment')).toBe(true);
    expect(fieldNotifs.some((n) => n.type === 'NewAssignment')).toBe(true);
    expect(otherFieldNotifs.some((n) => n.type === 'NewAssignment')).toBe(false);
  });

  it('Event 3: Work order status change notifies Client for all status transitions', async () => {
    const wo = woService.MOCK_WORK_ORDERS[0];
    const targetClientId = String(wo.clientId?._id || wo.clientId);

    await woService.updateStatus(wo._id, 'InProgress', ADMIN_ID);
    await woService.updateStatus(wo._id, 'PendingReview', ADMIN_ID);
    const clientNotifs = await notifService.getByUser(targetClientId);

    expect(clientNotifs.some((n) => n.type === 'StatusUpdate' && n.metadata?.status === 'PendingReview')).toBe(true);
  });

  it('Event 4: Photos uploaded & AI verification result notifies both Client and Admin', async () => {
    const wo = woService.MOCK_WORK_ORDERS[0];
    const targetClientId = String(wo.clientId?._id || wo.clientId);

    await woService.uploadBeforeImage(wo._id, 'https://example.com/before.jpg', 0, undefined, 'Demo Client');
    await woService.uploadAfterImage(wo._id, 'https://example.com/after.jpg', 0, undefined, 'Field Team');

    const clientNotifs = await notifService.getByUser(targetClientId);
    const adminNotifs = await notifService.getByUser(ADMIN_ID);

    expect(clientNotifs.some((n) => n.type === 'AiInspectionCompleted')).toBe(true);
    expect(adminNotifs.some((n) => n.type === 'AiInspectionCompleted')).toBe(true);
  });

  it('Event 5: Work order closed notifies Client with report and invoice links', async () => {
    const wo = woService.MOCK_WORK_ORDERS[0];
    const targetClientId = String(wo.clientId?._id || wo.clientId);

    await woService.updateStatus(wo._id, 'Closed', ADMIN_ID);
    const clientNotifs = await notifService.getByUser(targetClientId);
    const closedNotif = clientNotifs.find((n) => n.type === 'JobCompleted');

    expect(closedNotif).toBeDefined();
    expect(closedNotif?.metadata?.reportUrl).toContain('/pdf');
    expect(closedNotif?.metadata?.invoiceUrl).toContain('/invoice');
  });

  it('Event 6: New chat message notifies the other party and not the sender', async () => {
    const wo = woService.MOCK_WORK_ORDERS[0];
    const targetClientId = String(wo.clientId?._id || wo.clientId);

    await chatService.sendMessage(wo.workOrderCode, FIELD_ID, 'FieldTeam', 'Technician arriving in 10 mins');

    const clientNotifs = await notifService.getByUser(targetClientId);
    const senderNotifs = await notifService.getByUser(FIELD_ID);

    expect(clientNotifs.some((n) => n.type === 'NewMessage')).toBe(true);
    expect(senderNotifs.some((n) => n.type === 'NewMessage')).toBe(false);
  });

  it('Event 7: New registration notifies Admin via /api/auth/register', async () => {
    const res = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Client User',
        email: `notif.reg.${Date.now()}@clearflow.pk`,
        password: 'Password123',
        role: 'Client',
        phone: '+923001234567',
      }),
    });

    expect(res.status).toBe(201);
    const adminNotifs = await notifService.getByUser(ADMIN_ID);
    expect(adminNotifs.some((n) => n.type === 'AccountCreated')).toBe(true);
  });

  it('Event 8: Registration approved/rejected notification & email helper work without throwing', async () => {
    IN_MEMORY_USERS.push({
      _id: FIELD_ID,
      name: 'Field Worker',
      email: 'field@clearflow.com',
      role: 'FieldTeam',
    } as any);

    await notifService.create({
      userId: FIELD_ID,
      type: 'RegistrationApproved',
      title: 'Registration Approved',
      message: 'Your field team account is now approved.',
      link: '/login',
      sendEmail: true,
    });

    const fieldNotifs = await notifService.getByUser(FIELD_ID);
    expect(fieldNotifs.some((n) => n.type === 'RegistrationApproved')).toBe(true);
    expect(EMAIL_DELIVERY_LOGS.length).toBeGreaterThan(0);

    // Even if email transport fails when EMAIL_ENABLED=true, sendNotificationEmail never throws
    env.EMAIL_ENABLED = true;
    env.SMTP_HOST = '';
    env.BREVO_API_KEY = '';
    env.SENDGRID_API_KEY = '';
    const ok = await sendNotificationEmail({
      to: 'worker@clearflow.pk',
      subject: 'Test',
      title: 'Test',
      message: 'Body',
    });
    expect(typeof ok).toBe('boolean');
  });

  it('Event 9: SLA scheduler & overload alert deduplicate repeated runs', async () => {
    woService.MOCK_WORK_ORDERS.push({
      _id: 'wo_sla_test_1',
      workOrderCode: 'WO-2026-9991',
      status: 'Open',
      clientId: CLIENT_ID,
      categoryId: { name: 'Cleaning', slaHours: 8 },
      locationAddress: 'Test Block',
      locationLat: 31.46,
      locationLng: 74.27,
      description: 'Overdue work order for SLA deduplication test',
      urgency: 'High',
      createdAt: new Date(Date.now() - 12 * 3600 * 1000),
    } as any);

    await scheduler.executeJobWithLock('job_sla_monitor', true);
    const countAfterFirst = (await notifService.getByUser(ADMIN_ID)).filter((n) =>
      n.title.startsWith('SLA Breach Alert:')
    ).length;

    await scheduler.executeJobWithLock('job_sla_monitor', true);
    const countAfterSecond = (await notifService.getByUser(ADMIN_ID)).filter((n) =>
      n.title.startsWith('SLA Breach Alert:')
    ).length;

    expect(countAfterFirst).toBeGreaterThan(0);
    expect(countAfterSecond).toBe(countAfterFirst);

    await scheduler.executeJobWithLock('job_daily_forecast', true);
    const overload1 = (await notifService.getByUser(ADMIN_ID)).filter((n) => n.type === 'OverloadAlert').length;
    await scheduler.executeJobWithLock('job_daily_forecast', true);
    const overload2 = (await notifService.getByUser(ADMIN_ID)).filter((n) => n.type === 'OverloadAlert').length;
    expect(overload2).toBe(overload1);
  });

  it('Unread count, mark-read, mark-all-read, and cross-user ownership enforcement (403)', async () => {
    const clientToken = await signTestToken(CLIENT_ID, 'Client', 'client@clearflow.com');
    const otherToken = await signTestToken(OTHER_CLIENT_ID, 'Client', 'other@clearflow.pk');

    const n1 = await notifService.create({
      userId: CLIENT_ID,
      type: 'StatusUpdate',
      title: 'Order 1',
      message: 'First notification',
    });
    await notifService.create({
      userId: CLIENT_ID,
      type: 'StatusUpdate',
      title: 'Order 2',
      message: 'Second notification',
    });

    // Unread count should be 2
    const countRes1 = await fetch(`${baseUrl}/api/notifications/unread-count`, {
      headers: { Authorization: `Bearer ${clientToken}` },
    });
    expect(countRes1.status).toBe(200);
    const countBody1 = (await countRes1.json()) as any;
    expect(countBody1.data.unreadCount).toBe(2);

    // Another user cannot mark Client's notification read (403) or delete it (403)
    const forbidRead = await fetch(`${baseUrl}/api/notifications/${n1._id}/read`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${otherToken}` },
    });
    expect(forbidRead.status).toBe(403);

    const forbidDel = await fetch(`${baseUrl}/api/notifications/${n1._id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${otherToken}` },
    });
    expect(forbidDel.status).toBe(403);

    // Owner marks one read -> unread count drops to 1
    const markOneRes = await fetch(`${baseUrl}/api/notifications/${n1._id}/read`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${clientToken}` },
    });
    expect(markOneRes.status).toBe(200);

    const countRes2 = await fetch(`${baseUrl}/api/notifications/unread-count`, {
      headers: { Authorization: `Bearer ${clientToken}` },
    });
    const countBody2 = (await countRes2.json()) as any;
    expect(countBody2.data.unreadCount).toBe(1);

    // Owner marks all read -> unread count drops to 0
    const markAllRes = await fetch(`${baseUrl}/api/notifications/read-all`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${clientToken}` },
    });
    expect(markAllRes.status).toBe(200);

    const countRes3 = await fetch(`${baseUrl}/api/notifications/unread-count`, {
      headers: { Authorization: `Bearer ${clientToken}` },
    });
    const countBody3 = (await countRes3.json()) as any;
    expect(countBody3.data.unreadCount).toBe(0);
  });
});
