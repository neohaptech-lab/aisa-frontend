<!-- compact -->
# API contract: setup

Axios baseURL already ends with /api/v1. If a path below starts with /api/v1, drop that prefix in code.
Money and quantity are strings. Dates are YYYY-MM-DD. Backend is a stub (X-AISA-Stub: true).

## Module: setup

### GET /api/v1/setup/first-run
Is first-run setup needed?

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "required": false,
  "edition": "online"
}
```

### POST /api/v1/setup/first-run
First-run setup (stub: always 'already done')

**Request body** (application/json, required)

[table #1]
| field | type | required | notes |
|---|---|---|---|
| admin | object | yes |  |
| admin.username | string | yes |  |
| admin.full_name | string | yes |  |
| admin.password | string | yes |  |
| company | object | yes |  |
| company.name | string | yes |  |
| company.short_name | string | yes |  |
| fiscal_year | object | yes |  |
| fiscal_year.start_date | string (date) | yes |  |
| fiscal_year.end_date | string (date) | yes |  |

Example from API:
```json
{
  "admin": {
    "full_name": "Muhammad Aslam",
    "password": "Admin1234",
    "username": "admin"
  },
  "company": {
    "name": "Al-Noor Furniture Showroom",
    "short_name": "ALNOOR"
  },
  "fiscal_year": {
    "end_date": "2027-06-30",
    "start_date": "2026-07-01"
  }
}
```

**Response 201** (application/json)

(no fields; type: object)

