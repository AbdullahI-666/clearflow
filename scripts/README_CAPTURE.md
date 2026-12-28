# Capturing ClearFlow Phase 4 Screenshots (Windows)

## Prerequisites
1. Start all three services:
   - `ai-service`: `cd ai-service && .\.venv\Scripts\python.exe app.py` (port `5001`)
   - `server`: `cd server && $env:EMAIL_ENABLED='false'; $env:JWT_SECRET='local_dev_secret_here'; npm run dev` (port `3000`)
   - `client`: `cd client && npm run dev` (port `5173`)
2. Set demo credentials from `.env.demo.example` (never hardcode real secrets, CNICs, or phone numbers).

## Seed Demo Data
```powershell
node scripts/seed_demo.mjs
```

## Capture Screenshots (Playwright fallback for human machine)
```powershell
npm install -D playwright
npx playwright install chromium
npm run screenshots
```

Screenshots are saved to `evidence/screenshots/` with `evidence/screenshots/manifest.csv`.
Inspect every PNG before submission to verify no secrets, real CNIC numbers, or real phone numbers appear.
