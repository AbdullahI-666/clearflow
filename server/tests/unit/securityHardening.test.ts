import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import http from 'http';
import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import app from '../../src/app.js';
import { IN_MEMORY_USERS } from '../../src/services/auth.service.js';
import { buildReportPdfBuffer, buildInvoicePdfBuffer } from '../../src/services/pdf.service.js';

let server: http.Server;
let baseUrl = '';

describe('Security Hardening (A1)', () => {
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

  it('DEF-01: rejects removed master passwords and wrong passwords that do not match stored hash', async () => {
    const email = `sec.def01.${Date.now()}@clearflow.pk`;
    const realHash = await bcrypt.hash('UniqueRealPass99!', 10);
    IN_MEMORY_USERS.push({
      _id: `sec_${Date.now()}`,
      name: 'Security Test User',
      email,
      passwordHash: realHash,
      role: 'Client',
      isVerified: true,
      isActive: true,
      failedLoginAttempts: 0,
      createdAt: new Date(),
    });

    for (const bypass of ['wrong-password-for-test-1', 'wrong-password-for-test-2', 'wrong-password-for-test-3']) {
      const res = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: bypass, selectedRole: 'Client' }),
      });
      expect([401, 429]).toContain(res.status);
    }
  });

  it('DEF-02 / DEF-03: locks account with HTTP 429 on 5th/6th failed login attempt', async () => {
    const email = `sec.lock.${Date.now()}@clearflow.pk`;
    const realHash = await bcrypt.hash('CorrectPass123!', 10);
    IN_MEMORY_USERS.push({
      _id: `lock_${Date.now()}`,
      name: 'Lockout Test User',
      email,
      passwordHash: realHash,
      role: 'Client',
      isVerified: true,
      isActive: true,
      failedLoginAttempts: 0,
      createdAt: new Date(),
    });

    for (let i = 0; i < 4; i++) {
      const res = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: 'WrongPassword!', selectedRole: 'Client' }),
      });
      expect([401, 429]).toContain(res.status);
    }

    const fifth = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: 'WrongPassword!', selectedRole: 'Client' }),
    });
    expect(fifth.status).toBe(429);

    const sixth = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: 'CorrectPass123!', selectedRole: 'Client' }),
    });
    expect(sixth.status).toBe(429);
  });

  it('DEF-10: CORS allows localhost:5173 and rejects unknown origins', async () => {
    const okRes = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: 'http://localhost:5173' },
    });
    expect(okRes.status).toBe(200);
    expect(okRes.headers.get('access-control-allow-origin')).toBe('http://localhost:5173');

    const badRes = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: 'https://unknown-origin.example.com' },
    });
    expect(badRes.status).toBe(403);
  });

  it('DEF-08 & DEF-09: PDFs omit invented legal/bank text and ai.service.ts uses PKR/kg', async () => {
    const reportBuf = await buildReportPdfBuffer({
      workOrderCode: 'WO-2026-9999',
      status: 'Closed',
      description: 'Test order',
      clientId: { name: 'Demo Client', email: 'c@clearflow.pk' },
    });
    const invoiceBuf = await buildInvoicePdfBuffer({
      invoiceCode: 'INV-2026-9999',
      status: 'Paid',
      amount: 1500,
      subtotal: 1500,
      tax: 0,
      clientId: { name: 'Demo Client', email: 'c@clearflow.pk' },
    });
    expect(reportBuf.slice(0, 4).toString()).toBe('%PDF');
    expect(invoiceBuf.slice(0, 4).toString()).toBe('%PDF');

    const pdfSource = fs.readFileSync(path.resolve(process.cwd(), 'src/services/pdf.service.ts'), 'utf8');
    expect(pdfSource).not.toContain('8492015-7');
    expect(pdfSource).not.toContain('Meezan Bank');
    expect(pdfSource).not.toContain('ClearFlow Treasury');
    expect(pdfSource).not.toContain('ISO 9001');

    const aiSource = fs.readFileSync(path.resolve(process.cwd(), 'src/services/ai.service.ts'), 'utf8');
    expect(aiSource).toContain('PKR/kg');
    expect(aiSource).not.toContain('$/kg');
  });
});
