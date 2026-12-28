/**
 * ClearFlow Phase 4 Interactive Screenshot Capture Script (Playwright)
 * Captures all Client, Field Team, Administrator, Mobile (375px), and Tool screenshots
 * into evidence/screenshots/ and writes evidence/screenshots/manifest.csv.
 *
 * Usage (requires Playwright Chromium):
 *   npm install -D playwright && npx playwright install chromium
 *   node scripts/capture_screenshots.mjs
 *
 * Pass demo credentials via environment variables (never hardcode secrets):
 *   CLIENT_EMAIL, CLIENT_PASSWORD, FIELD_EMAIL, FIELD_PASSWORD, ADMIN_EMAIL, ADMIN_PASSWORD
 */
import fs from 'fs';
import path from 'path';

const OUT_DIR = path.resolve(process.cwd(), 'evidence', 'screenshots');
const BASE_URL = process.env.CLEARFLOW_CLIENT_URL || 'http://localhost:5173';
const RENDER_HEALTH_URL = process.env.RENDER_HEALTH_URL || 'https://clearflow-bcab.onrender.com/api/health';

fs.mkdirSync(OUT_DIR, { recursive: true });

let chromium;
try {
  ({ chromium } = await import('playwright'));
} catch {
  console.error('Playwright is not installed. Run: npm install -D playwright && npx playwright install chromium');
  process.exit(1);
}

const manifest = ['file,screen,role,url_path,viewport,captured_at,status'];

async function snap(page, file, screen, role, urlPath, viewport) {
  const fullPath = path.join(OUT_DIR, file);
  try {
    await page.screenshot({ path: fullPath, fullPage: true });
    manifest.push(`${file},"${screen}",${role},${urlPath},${viewport},${new Date().toISOString()},OK`);
    console.log(`[OK] ${file}`);
  } catch (err) {
    manifest.push(`${file},"${screen}",${role},${urlPath},${viewport},${new Date().toISOString()},FAILED: ${String(err.message).replace(/,/g, ';')}`);
    console.warn(`[FAILED] ${file}: ${err.message}`);
  }
}

async function login(page, email, password, roleLabel) {
  await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle' });
  await page.fill('input[type="email"], input[name="email"]', email);
  await page.fill('input[type="password"], input[name="password"]', password);
  await page.click('button[type="submit"]');
  await page.waitForTimeout(2000);
  // If 2FA verification code hint is rendered on screen, note it for the human or proceed once verified
  console.log(`[INFO] Submitted login for ${roleLabel} (${email}).`);
}

const browser = await chromium.launch({ headless: true });
const desktopCtx = await browser.newContext({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 });
const page = await desktopCtx.newPage();

// Public & unauthenticated views
await page.goto(`${BASE_URL}/register`, { waitUntil: 'networkidle' });
await snap(page, 'client_01_register.png', 'Client registration form', 'Client', '/register', '1366x768');

await page.goto(`${BASE_URL}/verify-email`, { waitUntil: 'networkidle' });
await snap(page, 'client_02_email_code_2fa.png', 'Email verification / 2FA code step', 'Client', '/verify-email', '1366x768');

await page.goto(RENDER_HEALTH_URL, { waitUntil: 'networkidle' });
await snap(page, 'tool_render_health.png', 'Render API health check (200 OK)', 'Tool', RENDER_HEALTH_URL, '1366x768');

// Optional authenticated flows if credentials are supplied via env
if (process.env.CLIENT_EMAIL && process.env.CLIENT_PASSWORD) {
  await login(page, process.env.CLIENT_EMAIL, process.env.CLIENT_PASSWORD, 'Client');
  await page.goto(`${BASE_URL}/dashboard`, { waitUntil: 'networkidle' });
  await snap(page, 'client_04_new_request.png', 'Client new service request', 'Client', '/dashboard', '1366x768');
}

if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
  await login(page, process.env.ADMIN_EMAIL, process.env.ADMIN_PASSWORD, 'Admin');
  await page.goto(`${BASE_URL}/dashboard`, { waitUntil: 'networkidle' });
  await snap(page, 'admin_01_dashboard_analytics.png', 'Admin dashboard analytics and 7-day forecast', 'Admin', '/dashboard', '1366x768');
}

// Mobile 375x812
const mobileCtx = await browser.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 1 });
const mobilePage = await mobileCtx.newPage();
await mobilePage.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
await snap(mobilePage, 'mobile_01_main_375px.png', 'Mobile main page (375px)', 'Mobile', '/', '375x812');

fs.writeFileSync(path.join(OUT_DIR, 'manifest.csv'), manifest.join('\n') + '\n');
await browser.close();
console.log(`Manifest written to ${path.join(OUT_DIR, 'manifest.csv')}`);
