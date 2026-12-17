<!-- compact -->
# API contract: trial-balance

Axios baseURL already ends with /api/v1. If a path below starts with /api/v1, drop that prefix in code.
Money and quantity are strings. Dates are YYYY-MM-DD. Backend is a stub (X-AISA-Stub: true).

## Module: trial-balance

### GET /api/v1/trial-balance
Trial balance as on a date

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| as_on | query | string (date) or null | no | YYYY-MM-DD; default today |

**Response 200** (application/json)

[table #1]
| field | type | required | notes |
|---|---|---|---|
| as_on | string (date) | yes |  |
| rows | array of object | yes |  |
| rows[].account | object | yes | Small embedded object next to an `_id` field. |
| rows[].account.id | integer | yes |  |
| rows[].account.code | string | yes |  |
| rows[].account.name | string | yes |  |
| rows[].account_type | string | yes |  |
| rows[].debit | string | yes |  |
| rows[].credit | string | yes |  |
| total_debit | string | yes |  |
| total_credit | string | yes |  |
| is_balanced | boolean | yes |  |

