<!-- compact -->
# API contract: fiscal-years

Axios baseURL already ends with /api/v1. If a path below starts with /api/v1, drop that prefix in code.
Money and quantity are strings. Dates are YYYY-MM-DD. Backend is a stub (X-AISA-Stub: true).

## Module: fiscal-years

### GET /api/v1/fiscal-years
List fiscal years

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| page | query | integer | no | default: 1 |
| page_size | query | integer | no | default: 25 |
| search | query | string or null | no |  |
| status | query | string or null | no | enum: "open", "closing", "closed" |

**Response 200** (application/json)

[table #1]
| field | type | required | notes |
|---|---|---|---|
| items | array of object | yes |  |
| items[].version | integer | yes |  |
| items[].created_at | string (date-time) | yes |  |
| items[].created_by | object or null | no |  |
| items[].created_by.id | integer | yes |  |
| items[].created_by.full_name | string | yes |  |
| items[].updated_at | string (date-time) or null | no |  |
| items[].id | integer | yes |  |
| items[].name | string | yes |  |
| items[].start_date | string (date) | yes |  |
| items[].end_date | string (date) | yes |  |
| items[].status | string | yes | enum: "open", "closing", "closed" |
| items[].periods | array of object | yes |  |
| items[].periods[].id | integer | yes |  |
| items[].periods[].name | string | yes |  |
| items[].periods[].start_date | string (date) | yes |  |
| items[].periods[].end_date | string (date) | yes |  |
| items[].periods[].status | string | yes | enum: "open", "closed" |
| total | integer | yes |  |
| page | integer | yes |  |
| page_size | integer | yes |  |

### POST /api/v1/fiscal-years
Create fiscal year (monthly periods are made automatically)

**Request body** (application/json, required)

| field | type | required | notes |
|---|---|---|---|
| name | string | yes |  |
| start_date | string (date) | yes |  |
| end_date | string (date) | yes |  |

Example from API:
```json
{
  "end_date": "2027-06-30",
  "name": "FY 2026-27",
  "start_date": "2026-07-01"
}
```

**Response 201** (application/json)

[table #2]
| field | type | required | notes |
|---|---|---|---|
| version | integer | yes |  |
| created_at | string (date-time) | yes |  |
| created_by | object or null | no |  |
| created_by.id | integer | yes |  |
| created_by.full_name | string | yes |  |
| updated_at | string (date-time) or null | no |  |
| id | integer | yes |  |
| name | string | yes |  |
| start_date | string (date) | yes |  |
| end_date | string (date) | yes |  |
| status | string | yes | enum: "open", "closing", "closed" |
| periods | array of object | yes |  |
| periods[].id | integer | yes |  |
| periods[].name | string | yes |  |
| periods[].start_date | string (date) | yes |  |
| periods[].end_date | string (date) | yes |  |
| periods[].status | string | yes | enum: "open", "closed" |

### GET /api/v1/fiscal-years/{fiscal_year_id}
Get fiscal year

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| fiscal_year_id | path | integer | yes |  |

**Response 200** (application/json)

(same fields as table #2)

