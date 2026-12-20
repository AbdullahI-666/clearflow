# T4 — Live AI Service Path Proof (`source: "flask"` vs `source: "fallback"`)

**Date:** 2026-12-19 | **Endpoints Tested:** `GET /api/analytics/predict` and `POST /api/ai/verify` on Express `http://localhost:3000` (calling Flask `http://localhost:5001` with 5s `AbortSignal.timeout(5000)`).  
**Security Note:** No secrets, tokens, or credentials are included below.

## 1. Flask Running (`http://localhost:5001` healthy)

### `GET /api/analytics/predict` (after `seed_demo.mjs` seeded 16 historical days → 17 daily points)
```json
{
  "source": "flask",
  "method": "forecaster_v1",
  "model": "clearflow-forecaster-v1.0 (forecaster_v1)",
  "historicalDataPoints": 17,
  "overallConfidence": 0.85,
  "days": 7,
  "firstDay": {
    "date": "2026-12-21",
    "dayOfWeek": "Monday",
    "predictedRequests": 6,
    "recommendedStaff": 1,
    "confidence": 0.85,
    "categoryDemand": {
      "Cleaning": 2,
      "Electrical Repair": 2,
      "Plumbing": 1,
      "Waste & Recycling": 1
    }
  }
}
```
Server log emitted: `[AI Predict] source=flask (http://localhost:5001/predict) method=forecaster_v1 days=7`

### `POST /api/ai/verify` — G5 synthetic fixtures (`ai-service/tests/fixtures/`)
| Case | Result | Confidence | Duplicate | `source` | Processing (ms) | Roundtrip (ms) |
|---|---|---:|---|---|---:|---:|
| (a) Distinct (`before_dirty.png` -> `after_clean.png`) | **Pass** | `0.9748` | `false` | `flask` | `141` | `323` |
| (b) Identical (`after_clean.png` -> `after_clean.png`) | **Fail** | `0.9748` | `true` | `flask` | `24` | `38` |
| (c) Unreachable URL | **Flagged** | `0` | `false` | `flask` | `2055` | `2066` |
Server log emitted: `[AI Verify] source=flask (http://localhost:5001/verify) -> ...`

*(Note: with `<14` daily records Flask selects `moving_average`; once `seed_demo.mjs` seeds 16 historical days (`17` total daily buckets), Express aggregates them and Flask runs the trained `forecaster_v1` model.)*

---

## 2. Flask Stopped (`PORT_5001_LISTENING=False`)

### `GET /api/analytics/predict`
```json
{
  "source": "fallback",
  "model": "Internal Linear Regression Fallback (Express 7-Day Rolling Workload Predictor)",
  "days": 7,
  "firstDay": {
    "date": "2026-12-20",
    "dayOfWeek": "Sunday",
    "predictedRequests": 35,
    "recommendedStaff": 8,
    "confidence": 0.88,
    "categoryDemand": {
      "Cleaning": 13,
      "Electrical Repair": 9,
      "Plumbing": 7,
      "Waste & Recycling": 6
    }
  }
}
```
Server logs emitted:
- `[AI Predict] source=fallback reason=fetch failed`
- `[AI Predict] source=fallback (Express linear regression)`

### `POST /api/ai/verify` (same unreachable test URLs)
```json
{
  "source": "fallback",
  "result": "Pass",
  "modelVersion": "ClearFlow-VisionEngine-v2.4",
  "processingTimeMs": 167
}
```
Server logs emitted:
- `[AI Verify] source=fallback reason=fetch failed`
- `[AI Verify] source=fallback (Express libvips)`

*(Updated in G2, commit `0ce2ae0`: Express fallback no longer returns `Pass` on unreadable/unfetchable photos — it now returns `Flagged` with `confidenceScore: 0`, matching Flask. The earlier `Pass` excerpt above was captured before G2.)*
