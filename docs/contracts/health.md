<!-- compact -->
# API contract: health

Axios baseURL already ends with /api/v1. If a path below starts with /api/v1, drop that prefix in code.
Money and quantity are strings. Dates are YYYY-MM-DD. Backend is a stub (X-AISA-Stub: true).

## Module: health

### GET /api/health
Health

**Response 200** (application/json)

| field | type | required | notes |
|---|---|---|---|
| status | string | yes |  |
| app | string | yes |  |
| env | string | yes |  |
| edition | string | yes |  |
| version | string | yes |  |

