/**
 * ClearFlow Demo Data Seeder (T7)
 * Seeds via the live API using env credentials only (never hardcodes secrets).
 * Creates:
 *   - 1 verified Client (dummy Pakistani CNIC)
 *   - 1 approved Field Team member
 *   - 1 pending Field Team applicant (left waiting for admin approval)
 *   - Work orders in Open, Assigned, InProgress, and Closed (with chat + auto-invoice)
 */
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const BASE = (process.env.CLEARFLOW_API_URL || 'http://localhost:3000/api').replace(/\/$/, '');
const TINY_PNG_B64 = 'iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAAD0lEQVR42mP8z8BQz0AEAAALAAH/5h8SAAAAAElFTkSuQmCC';

async function api(p, opts = {}) {
  const res = await fetch(`${BASE}${p}`, {
    ...opts,
    headers: {
      ...(opts.body && !(opts.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
      ...(opts.headers || {}),
    },
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch {}
  return { status: res.status, json, text };
}

async function login2FA(email, password, role) {
  const r1 = await api('/auth/login', { method: 'POST', body: JSON.stringify({ email, password, selectedRole: role }) });
  if (r1.json?.data?.token) return r1.json.data;
  const code = r1.json?.data?.codeHint;
  if (!code) throw new Error(`Login failed for ${role} (${r1.status}): ${r1.json?.message}`);
  const r2 = await api('/auth/verify-login-code', { method: 'POST', body: JSON.stringify({ email, code }) });
  if (!r2.json?.data?.token) throw new Error(`2FA failed for ${role} (${r2.status}): ${r2.json?.message}`);
  return r2.json.data;
}

async function main() {
  const ts = Date.now();
  const suffix = String(ts).slice(-7);
  const adminToken = process.env.DEMO_ADMIN_TOKEN || '';
  if (!adminToken && (!process.env.DEMO_ADMIN_EMAIL || !process.env.DEMO_ADMIN_PASSWORD)) {
    throw new Error('Provide DEMO_ADMIN_TOKEN or DEMO_ADMIN_EMAIL + DEMO_ADMIN_PASSWORD in env.');
  }
  const admTok = adminToken || (await login2FA(process.env.DEMO_ADMIN_EMAIL, process.env.DEMO_ADMIN_PASSWORD, 'Admin')).token;

  const clientPass = process.env.DEMO_CLIENT_PASSWORD || `Demo!${crypto.randomBytes(6).toString('hex')}9`;
  const clientEmail = process.env.DEMO_CLIENT_EMAIL || `demo.client.${suffix}@example.test`;
  const fieldPass = process.env.DEMO_FIELD_PASSWORD || `Demo!${crypto.randomBytes(6).toString('hex')}9`;
  const fieldEmail = process.env.DEMO_FIELD_EMAIL || `demo.worker.${suffix}@example.test`;
  const pendPass = process.env.DEMO_PENDING_FIELD_PASSWORD || `Demo!${crypto.randomBytes(6).toString('hex')}9`;
  const pendEmail = process.env.DEMO_PENDING_FIELD_EMAIL || `demo.pending.${suffix}@example.test`;

  const clientCnic = process.env.DEMO_CLIENT_CNIC || `35202-${suffix}-1`;
  const fieldCnic = process.env.DEMO_FIELD_CNIC || `35201-${suffix}-1`;
  const pendCnic = `35203-${suffix}-2`;

  // 1. Client
  const regC = await api('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name: 'Demo Client User', email: clientEmail, password: clientPass, role: 'Client', phone: '+923000000201' }),
  });
  await api('/auth/verify-code', { method: 'POST', body: JSON.stringify({ email: clientEmail, code: regC.json?.data?.verificationCode }) });
  const cli = await login2FA(clientEmail, clientPass, 'Client');
  await api('/users/verify-identity', {
    method: 'POST',
    headers: { Authorization: `Bearer ${cli.token}` },
    body: JSON.stringify({ cnic: clientCnic, phone: '+923000000201', city: 'Lahore' }),
  });

  // 2. Approved Field Team member (via FormData with CNIC front PNG)
  const fd1 = new FormData();
  fd1.append('name', 'Demo Approved Worker');
  fd1.append('email', fieldEmail);
  fd1.append('password', fieldPass);
  fd1.append('confirmPassword', fieldPass);
  fd1.append('role', 'FieldTeam');
  fd1.append('cnic', fieldCnic);
  fd1.append('phone', '03000000202');
  fd1.append('city', 'Lahore');
  fd1.append('serviceCategories', JSON.stringify(['Cleaning', 'Electrical Repair']));
  fd1.append('consent', 'true');
  fd1.append('cnicFront', new Blob([Buffer.from(TINY_PNG_B64, 'base64')], { type: 'image/png' }), 'cnic_front.png');
  const regF = await api('/auth/register', { method: 'POST', body: fd1 });
  let fId = regF.json?.data?.userId || regF.json?.data?.user?._id || regF.json?.data?.user?.id || regF.json?.data?._id || regF.json?.data?.id;
  if (!fId) {
    const pendList = await api('/admin/field-team-registrations?status=pending', { headers: { Authorization: `Bearer ${admTok}` } });
    fId = pendList.json?.data?.registrations?.find((r) => r.email === fieldEmail)?.id;
  }
  if (fId) {
    await api(`/admin/field-team-registrations/${fId}/approve`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${admTok}` },
    });
  }

  // 3. Pending Field Team applicant
  const fd2 = new FormData();
  fd2.append('name', 'Demo Pending Applicant');
  fd2.append('email', pendEmail);
  fd2.append('password', pendPass);
  fd2.append('confirmPassword', pendPass);
  fd2.append('role', 'FieldTeam');
  fd2.append('cnic', pendCnic);
  fd2.append('phone', '03000000203');
  fd2.append('city', 'Lahore');
  fd2.append('serviceCategories', JSON.stringify(['Plumbing']));
  fd2.append('consent', 'true');
  fd2.append('cnicFront', new Blob([Buffer.from(TINY_PNG_B64, 'base64')], { type: 'image/png' }), 'cnic_front_p.png');
  await api('/auth/register', { method: 'POST', body: fd2 });

  // 4. Create active teams matching Cleaning & Plumbing categories for auto-assignment (G4)
  await api('/teams', {
    method: 'POST',
    headers: { Authorization: `Bearer ${admTok}` },
    body: JSON.stringify({ name: 'Alpha Cleaning Crew', categoryId: 'Cleaning', zoneLat: 31.4701, zoneLng: 74.2731, zoneRadiusKm: 10, averageRating: 4.9 }),
  });
  await api('/teams', {
    method: 'POST',
    headers: { Authorization: `Bearer ${admTok}` },
    body: JSON.stringify({ name: 'Beta Plumbing Crew', categoryId: 'Plumbing', zoneLat: 31.4705, zoneLng: 74.2735, zoneRadiusKm: 10, averageRating: 4.8 }),
  });

  // 5. Seed work orders in Open, Assigned, InProgress, Closed
  const makeWo = async (cat, desc) => {
    const r = await api('/work-orders', {
      method: 'POST',
      headers: { Authorization: `Bearer ${cli.token}` },
      body: JSON.stringify({
        categoryId: cat,
        locationAddress: 'Demo Campus Block A, Lahore',
        locationLat: 31.4697,
        locationLng: 74.2728,
        description: desc,
        urgency: 'Medium',
      }),
    });
    return r.json?.data;
  };
  const woOpen = await makeWo('Cleaning', 'Routine cleaning request left in Open state for demo');
  const woAssigned = await makeWo('Electrical Repair', 'Circuit breaker check left in Assigned state for demo');
  if (woAssigned?._id) {
    await api(`/work-orders/${woAssigned._id}/status`, { method: 'PATCH', headers: { Authorization: `Bearer ${admTok}` }, body: JSON.stringify({ status: 'Assigned' }) });
  }
  const woInProg = await makeWo('Plumbing', 'Pipe leak repair currently InProgress for live tracking demo');
  if (woInProg?._id) {
    for (const s of ['Assigned', 'InProgress']) {
      await api(`/work-orders/${woInProg._id}/status`, { method: 'PATCH', headers: { Authorization: `Bearer ${admTok}` }, body: JSON.stringify({ status: s }) });
    }
    await api(`/chat/${woInProg.workOrderCode}`, { method: 'POST', headers: { Authorization: `Bearer ${cli.token}` }, body: JSON.stringify({ message: 'Please call upon arrival at Block A gate.' }) });
  }
  const woClosed = await makeWo('E-Waste Recycling', 'Decommissioned monitor pickup closed with auto-invoice for demo');
  if (woClosed?._id) {
    await api(`/chat/${woClosed.workOrderCode}`, { method: 'POST', headers: { Authorization: `Bearer ${cli.token}` }, body: JSON.stringify({ message: 'Monitors are packed at IT Wing reception.' }) });
    for (const s of ['Assigned', 'InProgress', 'PendingReview', 'Closed']) {
      await api(`/work-orders/${woClosed._id}/status`, { method: 'PATCH', headers: { Authorization: `Bearer ${admTok}` }, body: JSON.stringify({ status: s }) });
    }
  }

  // 5. Seed 16 days of historical work-order entries so Flask /predict activates forecaster_v1
  const historicalCodes = [];
  for (let d = 1; d <= 16; d++) {
    const dayDate = new Date(Date.now() - d * 86400000).toISOString();
    const hWo = await makeWo(d % 2 === 0 ? 'Cleaning' : 'Plumbing', `Historical seeded facility order day -${d} for workload forecast model`);
    if (hWo?._id) {
      await api(`/work-orders/${hWo._id}`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${admTok}` },
        body: JSON.stringify({ createdAt: dayDate, status: 'Closed' }),
      });
      historicalCodes.push(hWo.workOrderCode);
    }
  }

  // Write non-secret summary only (no passwords/tokens!)
  console.log(JSON.stringify({
    seeded: true,
    clientEmail,
    fieldEmail,
    pendingFieldEmail: pendEmail,
    historicalDaysSeeded: historicalCodes.length,
    orders: {
      open: woOpen?.workOrderCode,
      assigned: woAssigned?.workOrderCode,
      inProgress: woInProg?.workOrderCode,
      closed: woClosed?.workOrderCode,
    },
  }, null, 2));
}

main().catch((e) => { console.error(e.message); process.exit(1); });
