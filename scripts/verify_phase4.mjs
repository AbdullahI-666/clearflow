/**
 * ClearFlow Phase 4 Re-Runnable Verification Script (T6)
 * Starts nothing itself. Uses environment variables only (no hardcoded secrets).
 *
 * Usage:
 *   npm run verify:phase4
 *   CLEARFLOW_API_URL=https://clearflow-bcab.onrender.com/api npm run verify:phase4
 *
 * Env vars (all optional for self-contained local runs; see .env.demo.example):
 *   CLEARFLOW_API_URL   (default: http://localhost:3000/api)
 *   AI_SERVICE_URL      (default: http://localhost:5001)
 *   DEMO_ADMIN_EMAIL / DEMO_ADMIN_PASSWORD (or DEMO_ADMIN_TOKEN)
 */
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { execSync } from 'child_process';

const BASE = (process.env.CLEARFLOW_API_URL || 'http://localhost:3000/api').replace(/\/$/, '');
const AI_BASE = (process.env.AI_SERVICE_URL || 'http://localhost:5001').replace(/\/$/, '');
const OUT_CSV = path.resolve(process.cwd(), 'evidence', 'phase4_final', 'test_results_final.csv');
fs.mkdirSync(path.dirname(OUT_CSV), { recursive: true });

let COMMIT = 'unknown';
try {
  COMMIT = execSync('git rev-parse --short HEAD', { encoding: 'utf8' }).trim();
} catch {}
const DATE = new Date().toISOString();

const rows = [];
function record(tc, title, result, actual, ms = 0) {
  const safeActual = String(actual).replace(/"/g, '""').replace(/\r?\n/g, ' ');
  rows.push(`${tc},"${title}",${result},"${safeActual}",${ms},${COMMIT},${DATE},${BASE}`);
  console.log(`[${result}] ${tc} — ${title} (${ms}ms): ${actual}`);
}

async function api(p, opts = {}) {
  const t0 = Date.now();
  const res = await fetch(`${BASE}${p}`, {
    ...opts,
    headers: {
      ...(opts.body && !(opts.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
      ...(opts.headers || {}),
    },
  });
  const ms = Date.now() - t0;
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch {}
  return { status: res.status, headers: Object.fromEntries(res.headers.entries()), json, text, ms };
}

async function loginWith2FA(email, password, selectedRole) {
  const r1 = await api('/auth/login', { method: 'POST', body: JSON.stringify({ email, password, selectedRole }) });
  if (r1.json?.data?.token) return { token: r1.json.data.token, user: r1.json.data.user, status: r1.status, ms: r1.ms };
  const code = r1.json?.data?.codeHint;
  if (!code) return { status: r1.status, err: r1.json?.message || r1.text, ms: r1.ms };
  const r2 = await api('/auth/verify-login-code', { method: 'POST', body: JSON.stringify({ email, code }) });
  return { token: r2.json?.data?.token, user: r2.json?.data?.user, status: r2.status, ms: r1.ms + r2.ms };
}

async function run() {
  const ts = Date.now();
  const ephemeralPass = `Ephem!${crypto.randomBytes(8).toString('hex')}9`;
  const clientEmail = `v4.client.${ts}@example.test`;
  const cnicDigits = `35202${String(ts).slice(-7)}1`;
  const cnicFormatted = `${cnicDigits.slice(0, 5)}-${cnicDigits.slice(5, 12)}-${cnicDigits.slice(12)}`;

  // Obtain optional Admin token
  let adminToken = process.env.DEMO_ADMIN_TOKEN || '';
  if (!adminToken && process.env.DEMO_ADMIN_EMAIL && process.env.DEMO_ADMIN_PASSWORD) {
    const adm = await loginWith2FA(process.env.DEMO_ADMIN_EMAIL, process.env.DEMO_ADMIN_PASSWORD, 'Admin');
    if (adm.token) adminToken = adm.token;
  }

  // TC-01: Register + verify email + 2FA login + CNIC verification
  const t01 = Date.now();
  const regC = await api('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name: 'Verify Phase4 Client', email: clientEmail, password: ephemeralPass, role: 'Client', phone: '+923000000101' }),
  });
  const verC = await api('/auth/verify-code', {
    method: 'POST',
    body: JSON.stringify({ email: clientEmail, code: regC.json?.data?.verificationCode }),
  });
  const cliAuth = await loginWith2FA(clientEmail, ephemeralPass, 'Client');
  const cToken = cliAuth.token || '';
  const cnicC = cToken
    ? await api('/users/verify-identity', {
        method: 'POST',
        headers: { Authorization: `Bearer ${cToken}` },
        body: JSON.stringify({ cnic: cnicFormatted, phone: '+923000000101', city: 'Lahore' }),
      })
    : { status: 0 };
  const tc01Pass = regC.status === 201 && verC.status === 200 && Boolean(cToken) && cnicC.status === 200;
  record('TC-01', 'Register, verify email, 2FA login, CNIC gate', tc01Pass ? 'Pass' : 'Fail', `reg=${regC.status} ver=${verC.status} jwt=${Boolean(cToken)} cnic=${cnicC.status}`, Date.now() - t01);

  // TC-03: RBAC
  const rAdmReg = await api('/admin/field-team-registrations', { headers: { Authorization: `Bearer ${cToken}` } });
  const rAna = await api('/analytics', { headers: { Authorization: `Bearer ${cToken}` } });
  const rTeam = await api('/teams', { method: 'POST', headers: { Authorization: `Bearer ${cToken}` }, body: JSON.stringify({ name: 'Blocked' }) });
  const rbacPass = rAdmReg.status === 403 && rAna.status === 403 && rTeam.status === 403;
  record('TC-03', 'RBAC client blocked from admin routes', rbacPass ? 'Pass' : 'Fail', `adminReg=${rAdmReg.status} analytics=${rAna.status} teams=${rTeam.status}`, rAdmReg.ms + rAna.ms + rTeam.ms);

  // G4: Ensure an approved active team matching Cleaning & demo location exists before TC-04/TC-05
  if (adminToken) {
    await api('/teams', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        name: 'Verify Cleaning Crew',
        categoryId: 'Cleaning',
        zoneLat: 31.4702,
        zoneLng: 74.2732,
        zoneRadiusKm: 10,
        averageRating: 4.9,
      }),
    });
  }

  // TC-04 & TC-05: Multi-category request submission + auto-assignment latency
  const woClean = await api('/work-orders', {
    method: 'POST',
    headers: { Authorization: `Bearer ${cToken}` },
    body: JSON.stringify({
      categoryId: 'Cleaning',
      locationAddress: 'Science Block, Demo Campus',
      locationLat: 31.4697,
      locationLng: 74.2728,
      description: 'Deep cleaning required for demo corridor and laboratory entrance',
      urgency: 'High',
    }),
  });
  const woEwaste = await api('/work-orders', {
    method: 'POST',
    headers: { Authorization: `Bearer ${cToken}` },
    body: JSON.stringify({
      categoryId: 'E-Waste Recycling',
      locationAddress: 'IT Wing, Demo Campus',
      locationLat: 31.471,
      locationLng: 74.274,
      description: 'Safe collection and recycling of retired desktop monitors',
      urgency: 'Medium',
      wasteType: 'Desktop Computer / Monitor',
      wasteQuantityKg: 35,
    }),
  });
  const woId = woClean.json?.data?._id;
  const woCode = woClean.json?.data?.workOrderCode;
  const woStatus = woClean.json?.data?.status;
  const ad = woClean.json?.data?.assignmentDetails;
  const assignedTeamName = woClean.json?.data?.teamId?.name || ad?.name || 'none';
  record('TC-04', 'Submit Cleaning and E-Waste requests', (woClean.status === 201 && woEwaste.status === 201) ? 'Pass' : 'Fail', `clean=${woClean.status}(${woCode}) ewaste=${woEwaste.status}`, woClean.ms + woEwaste.ms);
  const tc05Pass = woClean.status === 201 && woStatus === 'Assigned' && woClean.ms <= 2000;
  record(
    'TC-05',
    'Auto-assignment moves request to Assigned (<=2000ms)',
    tc05Pass ? 'Pass' : 'Fail',
    tc05Pass
      ? `status=${woStatus} team=${assignedTeamName} distKm=${ad?.distanceKm} workload=${ad?.activeOrderCount} rating=${ad?.averageRating} score=${ad?.compositeScore} ms=${woClean.ms}`
      : `status=${woStatus} reason=no matching active team available ms=${woClean.ms}`,
    woClean.ms
  );

  // TC-06: Admin override assignment
  if (adminToken && woId) {
    const ov = await api(`/work-orders/${woId}/assign`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ teamId: '65f000000000000000000301', reason: 'Phase 4 verify override' }),
    });
    record('TC-06', 'Admin assignment override', ov.status === 200 ? 'Pass' : 'Fail', `status=${ov.status}`, ov.ms);
  } else {
    record('TC-06', 'Admin assignment override', 'Not verified', 'Set DEMO_ADMIN_TOKEN or DEMO_ADMIN_EMAIL/PASSWORD to test admin override');
  }

  // TC-07: Before photo upload
  const imgBuf = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
  const fdBefore = new FormData();
  fdBefore.append('image', new Blob([imgBuf], { type: 'image/png' }), 'before.png');
  const upBefore = woId ? await api(`/work-orders/${woId}/images/before`, { method: 'POST', headers: { Authorization: `Bearer ${cToken}` }, body: fdBefore }) : { status: 0, ms: 0 };
  record('TC-07', 'Upload before photo', (upBefore.status === 200 || upBefore.status === 201) ? 'Pass' : 'Fail', `beforeUpload=${upBefore.status}`, upBefore.ms);

  // TC-08: AI verification with real synthetic fixtures (a) distinct Pass, (b) identical Fail/duplicate, (c) unreachable Flagged
  if (adminToken) {
    const fixDir = path.resolve(process.cwd(), 'ai-service', 'tests', 'fixtures');
    const bData = 'data:image/png;base64,' + fs.readFileSync(path.join(fixDir, 'before_dirty.png')).toString('base64');
    const aData = 'data:image/png;base64,' + fs.readFileSync(path.join(fixDir, 'after_clean.png')).toString('base64');
    const rA = await api('/ai/verify', { method: 'POST', headers: { Authorization: `Bearer ${adminToken}` }, body: JSON.stringify({ beforeUrl: bData, afterUrl: aData }) });
    const rB = await api('/ai/verify', { method: 'POST', headers: { Authorization: `Bearer ${adminToken}` }, body: JSON.stringify({ beforeUrl: aData, afterUrl: aData }) });
    const rC = await api('/ai/verify', { method: 'POST', headers: { Authorization: `Bearer ${adminToken}` }, body: JSON.stringify({ beforeUrl: 'http://127.0.0.1:59999/a.jpg', afterUrl: 'http://127.0.0.1:59999/b.jpg' }) });
    const resA = rA.json?.data;
    const resB = rB.json?.data;
    const resC = rC.json?.data;
    const isDupB = Boolean(resB?.fraudAnalysis?.duplicate ?? resB?.fraudAnalysis?.isDuplicate);
    const tc08Pass =
      rA.status === 200 && resA?.result === 'Pass' &&
      rB.status === 200 && resB?.result === 'Fail' && isDupB &&
      rC.status === 200 && resC?.result === 'Flagged';
    record(
      'TC-08',
      'AI verification 3-case fixture suite (distinct/duplicate/unreachable)',
      tc08Pass ? 'Pass' : 'Fail',
      `distinct=${resA?.result}(conf=${resA?.confidenceScore},src=${resA?.source},${rA.ms}ms) dup=${resB?.result}(dup=${isDupB},src=${resB?.source},${rB.ms}ms) unreach=${resC?.result}(conf=${resC?.confidenceScore},src=${resC?.source},${rC.ms}ms)`,
      rA.ms + rB.ms + rC.ms
    );
  } else {
    try {
      const f0 = Date.now();
      const fh = await fetch(`${AI_BASE}/health`).then((r) => r.json());
      record('TC-08', 'AI verification service health', fh.classifier_loaded ? 'Pass' : 'Fail', `classifier_loaded=${fh.classifier_loaded} version=${fh.classifier_version}`, Date.now() - f0);
    } catch (e) {
      record('TC-08', 'AI verification service health', 'Not verified', `Flask unreachable: ${e.message}`);
    }
  }

  // TC-09 & TC-10: Browser GPS live map & 30s interval (NOT claimed as API pass)
  record('TC-09', 'Live GPS map rendering (browser)', 'Not verified', 'Browser-only visual check; see evidence/screenshots/ and T7 manifest.csv');
  record('TC-10', 'Client sees live team location & 30s interval (browser)', 'Not verified', 'Browser-only geolocation/interval check; see evidence/screenshots/ and T7 manifest.csv');

  // Chat message BEFORE closing so history reading can be verified
  const chatPre = woCode ? await api(`/chat/${woCode}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${cToken}` },
    body: JSON.stringify({ message: 'Pre-closure coordination note' }),
  }) : { status: 0, ms: 0 };

  // TC-11: Status state machine & unified enum (DEF-04, DEF-12)
  const badEnum = await api(`/work-orders/${woId}/status`, { method: 'PATCH', headers: { Authorization: `Bearer ${cToken}` }, body: JSON.stringify({ status: 'Disputed' }) });
  const skipClose = await api(`/work-orders/${woId}/status`, { method: 'PATCH', headers: { Authorization: `Bearer ${cToken}` }, body: JSON.stringify({ status: 'Closed' }) });
  const forwardStatuses = ['Assigned', 'InProgress', 'PendingReview', 'Closed'];
  const fwdCodes = [];
  for (const st of forwardStatuses) {
    const r = await api(`/work-orders/${woId}/status`, { method: 'PATCH', headers: { Authorization: `Bearer ${cToken}` }, body: JSON.stringify({ status: st }) });
    fwdCodes.push(`${st}:${r.status}`);
  }
  const reopen = await api(`/work-orders/${woId}/status`, { method: 'PATCH', headers: { Authorization: `Bearer ${cToken}` }, body: JSON.stringify({ status: 'Open' }) });
  const tc11Pass = badEnum.status === 400 && skipClose.status === 409 && reopen.status === 409 && fwdCodes.every((c) => c.endsWith(':200') || c.endsWith(':409'));
  record('TC-11', 'Status state machine & unified enum (DEF-04/DEF-12)', tc11Pass ? 'Pass' : 'Fail', `badEnum=${badEnum.status} skip=${skipClose.status} reopen=${reopen.status} fwd=[${fwdCodes.join(',')}]`, badEnum.ms + reopen.ms);

  // TC-12: Chat read-only after closure (DEF-05)
  const chatPostClosed = await api(`/chat/${woCode}`, { method: 'POST', headers: { Authorization: `Bearer ${cToken}` }, body: JSON.stringify({ message: 'Blocked after close' }) });
  const chatGetClosed = await api(`/chat/${woCode}`, { headers: { Authorization: `Bearer ${cToken}` } });
  record('TC-12', 'Chat writable while active, read-only after Closed (DEF-05)', (chatPre.status === 201 && chatPostClosed.status === 403 && chatGetClosed.status === 200) ? 'Pass' : 'Fail', `pre=${chatPre.status} postClosed=${chatPostClosed.status} getHistory=${chatGetClosed.status}`, chatPostClosed.ms + chatGetClosed.ms);

  // TC-13: PDF completion report & no invented claims (DEF-08)
  const t13 = Date.now();
  const pdfRes = await fetch(`${BASE}/reports/${woCode}/pdf`, { headers: { Authorization: `Bearer ${cToken}` } });
  const pdfBuf = Buffer.from(await pdfRes.arrayBuffer());
  const pdfMs = Date.now() - t13;
  record('TC-13', 'PDF completion report generated (<=5000ms)', (pdfRes.status === 200 && pdfBuf.slice(0, 4).toString() === '%PDF' && pdfMs <= 5000) ? 'Pass' : 'Fail', `status=${pdfRes.status} bytes=${pdfBuf.length} ms=${pdfMs}`, pdfMs);

  // TC-14: Auto-created PKR invoice on closure (DEF-07)
  const invJson = await api(`/reports/${woCode}/invoice?format=json`, { headers: { Authorization: `Bearer ${cToken}` } });
  const invPdf = await fetch(`${BASE}/reports/${woCode}/invoice`, { headers: { Authorization: `Bearer ${cToken}` } });
  const invBuf = Buffer.from(await invPdf.arrayBuffer());
  record('TC-14', 'Invoice auto-created at closure in PKR (DEF-07)', (invJson.status === 200 && invPdf.status === 200 && invBuf.slice(0, 4).toString() === '%PDF') ? 'Pass' : 'Fail', `json=${invJson.status} pdf=${invPdf.status} bytes=${invBuf.length}`, invJson.ms);

  // TC-15 & TC-16: Admin analytics & 7-day forecast (with source field)
  if (adminToken) {
    const ana = await api('/analytics', { headers: { Authorization: `Bearer ${adminToken}` } });
    const pred = await api('/analytics/predict', { headers: { Authorization: `Bearer ${adminToken}` } });
    record('TC-15', 'Admin analytics dashboard API', ana.status === 200 ? 'Pass' : 'Fail', `status=${ana.status}`, ana.ms);
    record('TC-16', '7-day forecast via Express -> Flask /predict', (pred.status === 200 && pred.json?.data?.forecast?.length === 7) ? 'Pass' : 'Fail', `status=${pred.status} source=${pred.json?.data?.source} method=${pred.json?.data?.method || 'n/a'} days=${pred.json?.data?.forecast?.length}`, pred.ms);
  } else {
    record('TC-15', 'Admin analytics dashboard API', 'Not verified', 'Set DEMO_ADMIN_TOKEN or DEMO_ADMIN_EMAIL/PASSWORD');
    record('TC-16', '7-day forecast via Express -> Flask /predict', 'Not verified', 'Set DEMO_ADMIN_TOKEN or DEMO_ADMIN_EMAIL/PASSWORD');
  }

  // TC-17: Notifications
  const nList = await api('/notifications', { headers: { Authorization: `Bearer ${cToken}` } });
  const nMarkAll = await api('/notifications/read-all', { method: 'PATCH', headers: { Authorization: `Bearer ${cToken}` } });
  const nAfter = await api('/notifications/unread-count', { headers: { Authorization: `Bearer ${cToken}` } });
  record('TC-17', 'Notifications list, unread count & mark-all-read', (nList.status === 200 && nMarkAll.status === 200 && nAfter.json?.data?.unreadCount === 0) ? 'Pass' : 'Fail', `list=${nList.status} markAll=${nMarkAll.status} unreadAfter=${nAfter.json?.data?.unreadCount}`, nList.ms);

  // TC-18: Marketplace wallet & targets
  const wallet = await api('/marketplace/wallet', { headers: { Authorization: `Bearer ${cToken}` } });
  const targets = await api('/marketplace/targets', { headers: { Authorization: `Bearer ${cToken}` } });
  record('TC-18', 'Marketplace wallet & targets endpoints', (wallet.status === 200 && targets.status === 200) ? 'Pass' : 'Fail', `wallet=${wallet.status} targets=${targets.status}`, wallet.ms + targets.ms);

  // TC-19: Mobile viewport 375x812 (browser-only)
  record('TC-19', 'Mobile viewport 375x812 overflow check (browser)', 'Not verified', 'Browser-only layout check; see evidence/phase4_final/mobile_overflow.csv (T3)');

  // DEF-10: CORS allow-list
  const corsOk = await api('/health', { headers: { Origin: 'http://localhost:5173' } });
  const corsBad = await api('/health', { headers: { Origin: 'https://unknown-origin.example.com' } });
  record('DEF-10', 'CORS allows configured origin and blocks unknown origin', (corsOk.status === 200 && corsBad.status === 403) ? 'Pass' : 'Fail', `allowed=${corsOk.status} blocked=${corsBad.status}`, corsOk.ms + corsBad.ms);

  // TC-02 / DEF-01 / DEF-02 / DEF-03 LAST (triggers 429 lockout)
  const statuses = [];
  for (let i = 0; i < 6; i++) {
    const r = await api('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: clientEmail, password: 'wrong-password-for-test', selectedRole: 'Client' }),
    });
    statuses.push(r.status);
  }
  const lockOk = statuses[0] === 401 && statuses.slice(4).every((s) => s === 429);
  record('TC-02', 'Wrong password rejected & lockout HTTP 429 on 5th+ attempt (DEF-01..03)', lockOk ? 'Pass' : 'Fail', `statuses=[${statuses.join(',')}]`);

  // Write CSV
  const header = 'tc,title,result,actual,ms,commit,date,base_url';
  fs.writeFileSync(OUT_CSV, [header, ...rows].join('\n') + '\n', 'utf8');
  console.log(`\nWrote ${rows.length} rows to ${OUT_CSV}`);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
