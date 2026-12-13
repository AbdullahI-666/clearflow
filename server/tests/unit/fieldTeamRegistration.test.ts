import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import http from 'http';
import bcrypt from 'bcryptjs';
import { SignJWT } from 'jose';
import app from '../../src/app.js';
import { env } from '../../src/config/env.js';
import { normalizeAndValidateCnic, normalizeAndValidatePkMobile } from '../../src/utils/cnic.js';
import { IN_MEMORY_USERS } from '../../src/services/auth.service.js';
import * as notifService from '../../src/services/notification.service.js';
import { EMAIL_DELIVERY_LOGS } from '../../src/services/email.service.js';

const ADMIN_ID = '65f000000000000000000001';
const CLIENT_ID = '65f000000000000000000002';

// Minimal valid 1x1 PNG bytes
const VALID_PNG_BYTES = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
  0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
  0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
  0x08, 0x06, 0x00, 0x00, 0x00, 0x1f, 0x15, 0xc4, 0x89,
]);

let server: http.Server;
let baseUrl = '';

async function signToken(userId: string, role: string, email: string) {
  const secret = new TextEncoder().encode(env.JWT_SECRET);
  return await new SignJWT({ userId, role, email })
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('1h')
    .sign(secret);
}

function buildFieldTeamFormData(overrides: Record<string, string> = {}, fileBytes: Buffer = VALID_PNG_BYTES) {
  const fd = new FormData();
  const fields: Record<string, string> = {
    role: 'FieldTeam',
    name: 'Bilal Ahmed',
    cnic: '35202-1234567-1',
    phone: '0300-1234567',
    email: `bilal.${Date.now()}.${Math.random().toString(36).slice(2, 6)}@clearflow.pk`,
    password: 'Password123',
    confirmPassword: 'Password123',
    serviceCategories: JSON.stringify(['Electrical', 'Plumbing']),
    city: 'Lahore',
    consent: 'true',
    ...overrides,
  };
  for (const [k, v] of Object.entries(fields)) {
    fd.append(k, v);
  }
  const blob = new Blob([new Uint8Array(fileBytes)], { type: 'image/png' });
  fd.append('cnicFront', blob, 'cnic-front.png');
  return fd;
}

describe('PB-41 Field Team Registration, Pakistani CNIC & Admin Approval', () => {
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
    env.EMAIL_ENABLED = false;
    notifService.IN_MEMORY_NOTIFS.length = 0;
    EMAIL_DELIVERY_LOGS.length = 0;
  });

  it('CNIC validation: valid dashed/undashed, gender derivation, and invalid cases', () => {
    const v1 = normalizeAndValidateCnic('35202-1234567-1');
    expect(v1.valid).toBe(true);
    expect(v1.normalized).toBe('3520212345671');
    expect(v1.masked).toBe('35202-*******-1');
    expect(v1.gender).toBe('Male');

    const v2 = normalizeAndValidateCnic('3520212345672');
    expect(v2.valid).toBe(true);
    expect(v2.gender).toBe('Female');

    expect(normalizeAndValidateCnic('352021234567').valid).toBe(false); // 12 digits
    expect(normalizeAndValidateCnic('35202123456712').valid).toBe(false); // 14 digits
    expect(normalizeAndValidateCnic('35202-123456A-1').valid).toBe(false); // letters
    expect(normalizeAndValidateCnic('0520212345671').valid).toBe(false); // starts with 0
    expect(normalizeAndValidateCnic('9520212345671').valid).toBe(false); // starts with 9
    expect(normalizeAndValidateCnic('1111111111111').valid).toBe(false); // all same digits
    expect(normalizeAndValidateCnic('0000000000000').valid).toBe(false); // fake
    expect(normalizeAndValidateCnic('1234567890123').valid).toBe(false); // fake
  });

  it('Pakistani mobile normalization: accepts 03XX-XXXXXXX, 03XXXXXXXXX, +923XXXXXXXXX', () => {
    expect(normalizeAndValidatePkMobile('0300-1234567').normalized).toBe('+923001234567');
    expect(normalizeAndValidatePkMobile('03001234567').normalized).toBe('+923001234567');
    expect(normalizeAndValidatePkMobile('+923001234567').normalized).toBe('+923001234567');
    expect(normalizeAndValidatePkMobile('042-1234567').valid).toBe(false);
  });

  it('Rejects fake image magic bytes and returns field-level errors', async () => {
    const fd = buildFieldTeamFormData(
      { cnic: '35202-2234567-1' },
      Buffer.from('not-a-real-image-file')
    );
    const res = await fetch(`${baseUrl}/api/auth/register`, { method: 'POST', body: fd });
    expect(res.status).toBe(400);
    const body = (await res.json()) as any;
    expect(body.errors.some((e: any) => e.field === 'cnicFront')).toBe(true);
  });

  it('Pending registration blocks login, notifies Admin, masks CNIC in list, hides CNIC from non-admin, and approves -> allows login', async () => {
    const email = `worker.approve.${Date.now()}@clearflow.pk`;
    const rand7 = String(Math.floor(1000000 + Math.random() * 8999999));
    const cnicDashed = `35202-${rand7}-1`;
    const cnicPlain = `35202${rand7}1`;
    const fd = buildFieldTeamFormData({ email, cnic: cnicDashed });
    const regRes = await fetch(`${baseUrl}/api/auth/register`, { method: 'POST', body: fd });
    expect(regRes.status).toBe(201);
    const regBody = (await regRes.json()) as any;
    const userId = regBody.data.userId;
    expect(regBody.data.registrationStatus).toBe('pending');
    expect(regBody.data.token).toBeUndefined();

    // Admin notified of new registration
    const adminNotifs = await notifService.getByUser(ADMIN_ID);
    expect(adminNotifs.some((n) => n.type === 'RegistrationSubmitted')).toBe(true);

    // Duplicate CNIC refused regardless of pending status
    const dupRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      body: buildFieldTeamFormData({
        email: `dup.${Date.now()}@clearflow.pk`,
        cnic: cnicPlain,
      }),
    });
    expect(dupRes.status).toBe(409);

    // Pending account cannot log in
    const pendingLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: 'Password123', selectedRole: 'FieldTeam' }),
    });
    expect(pendingLogin.status).toBe(403);
    const pendingLoginBody = (await pendingLogin.json()) as any;
    expect(pendingLoginBody.message).toContain('waiting for administrator approval');

    // Non-admin cannot access admin list or approve
    const clientToken = await signToken(CLIENT_ID, 'Client', 'client@clearflow.com');
    const forbidList = await fetch(`${baseUrl}/api/admin/field-team-registrations`, {
      headers: { Authorization: `Bearer ${clientToken}` },
    });
    expect(forbidList.status).toBe(403);

    const forbidApprove = await fetch(`${baseUrl}/api/admin/field-team-registrations/${userId}/approve`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${clientToken}` },
    });
    expect(forbidApprove.status).toBe(403);

    // Non-admin profile API never contains CNIC
    const workerSelfToken = await signToken(userId, 'FieldTeam', email);
    const meRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${workerSelfToken}` },
    });
    const meBody = (await meRes.json()) as any;
    expect(meBody.data.cnic).toBeUndefined();

    // Admin list shows masked CNIC
    const adminToken = await signToken(ADMIN_ID, 'Admin', 'admin@clearflow.com');
    const listRes = await fetch(`${baseUrl}/api/admin/field-team-registrations?status=pending`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    expect(listRes.status).toBe(200);
    const listBody = (await listRes.json()) as any;
    const found = listBody.data.registrations.find((r: any) => r.id === userId);
    expect(found).toBeDefined();
    expect(found.maskedCnic).toBe('35202-*******-1');
    expect(found.cnic).toBeUndefined();

    // Admin detail shows full CNIC and private file is served to Admin only
    const detailRes = await fetch(`${baseUrl}/api/admin/field-team-registrations/${userId}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const detailBody = (await detailRes.json()) as any;
    expect(detailBody.data.cnic).toBe(cnicDashed);
    expect(detailBody.data.hasCnicFront).toBe(true);

    const fileRes = await fetch(`${baseUrl}/api/admin/field-team-registrations/${userId}/files/front`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    expect(fileRes.status).toBe(200);

    // Admin approves -> applicant notified & emailed -> applicant can log in
    const appRes = await fetch(`${baseUrl}/api/admin/field-team-registrations/${userId}/approve`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    expect(appRes.status).toBe(200);

    const applicantNotifs = await notifService.getByUser(userId);
    expect(applicantNotifs.some((n) => n.type === 'RegistrationApproved')).toBe(true);
    expect(EMAIL_DELIVERY_LOGS.some((l) => l.to === email)).toBe(true);

    const approvedLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: 'Password123', selectedRole: 'FieldTeam' }),
    });
    expect(approvedLogin.status).toBe(200);
  });

  it('Admin reject requires reason, notifies/emails applicant, and rejected login shows reason', async () => {
    const email = `worker.reject.${Date.now()}@clearflow.pk`;
    const regRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      body: buildFieldTeamFormData({ email, cnic: `35202-${String(Math.floor(1000000 + Math.random() * 8999999))}-2` }),
    });
    const regBody = (await regRes.json()) as any;
    const userId = regBody.data.userId;
    const adminToken = await signToken(ADMIN_ID, 'Admin', 'admin@clearflow.com');

    // Reject without reason -> 400
    const badReject = await fetch(`${baseUrl}/api/admin/field-team-registrations/${userId}/reject`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason: '' }),
    });
    expect(badReject.status).toBe(400);

    // Reject with reason -> 200
    const goodReject = await fetch(`${baseUrl}/api/admin/field-team-registrations/${userId}/reject`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason: 'Blurry CNIC photo' }),
    });
    expect(goodReject.status).toBe(200);

    const applicantNotifs = await notifService.getByUser(userId);
    expect(applicantNotifs.some((n) => n.type === 'RegistrationRejected' && n.message.includes('Blurry CNIC photo'))).toBe(true);

    const rejLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: 'Password123', selectedRole: 'FieldTeam' }),
    });
    expect(rejLogin.status).toBe(403);
    const rejLoginBody = (await rejLogin.json()) as any;
    expect(rejLoginBody.message).toContain('Blurry CNIC photo');
  });

  it('Existing FieldTeam account without registrationStatus (migrated default approved) can still log in', async () => {
    const legacyEmail = `legacy.worker.${Date.now()}@clearflow.pk`;
    const passwordHash = await bcrypt.hash('LegacyPass123', 10);
    IN_MEMORY_USERS.push({
      _id: 'usr_legacy_' + Date.now(),
      name: 'Legacy Technician',
      email: legacyEmail,
      passwordHash,
      role: 'FieldTeam',
      phone: '+923001112233',
      isVerified: true,
      isActive: true,
      failedLoginAttempts: 0,
    } as any);

    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: legacyEmail, password: 'LegacyPass123', selectedRole: 'FieldTeam' }),
    });
    expect(loginRes.status).toBe(200);
  });
});
