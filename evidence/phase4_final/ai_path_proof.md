# T4 — Live AI Service Path Proof (`source: "flask"` vs `source: "fallback"`)

**Date:** 2026-12-19 | **Endpoints Tested:** `GET /api/analytics/predict` and `POST /api/ai/verify` on Express `http://localhost:3000` (calling Flask `http://localhost:5001` with 5s `AbortSignal.timeout(5000)`).  
**Security Note:** No secrets, tokens, or credentials are included below.

## 1. Flask Running (`http://localhost:5001` healthy)

### `GET /api/analytics/predict`
```json
{
  "source": "flask",
  "model": "clearflow-forecaster-v1.0 (moving_average)",
  "method": "moving_average",
  "days": 7,
  "firstDay": {
    "date": "2026-12-20",
    "dayOfWeek": "Sunday",
    "predictedRequests": 26,
    "recommendedStaff": 6,
    "confidence": 0.7,
    "categoryDemand": {
      "Cleaning": 10,
      "Electrical Repair": 7,
      "Plumbing": 5,
      "Waste & Recycling": 4
    }
  }
}
```
Server log emitted: `[AI Predict] source=flask (http://localhost:5001/predict) method=moving_average days=7`

### `POST /api/ai/verify` (unreachable test URLs)
```json
{
  "source": "flask",
  "result": "Flagged",
  "modelVersion": "clearflow-cv-v1.0",
  "processingTimeMs": 2069
}
```
Server log emitted: `[AI Verify] source=flask (http://localhost:5001/verify) -> Flagged (confidence=0)`

*(Note: when fewer than 14 historical days exist in the DB fallback series, Flask `/predict` correctly chooses its `moving_average` path; with >=14 daily rows it selects `forecaster_v1`, verified in `TC-16`.)*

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

*(Transparent quality note: when given unreachable image URLs, Flask accurately returned `Flagged`, whereas the legacy Express `vision.service.ts` fallback returned `Pass`.)*
