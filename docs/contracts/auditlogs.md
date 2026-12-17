<!-- compact -->
# API contract: audit-logs

Axios baseURL already ends with /api/v1. If a path below starts with /api/v1, drop that prefix in code.
Money and quantity are strings. Dates are YYYY-MM-DD. Backend is a stub (X-AISA-Stub: true).

## Module: audit-logs

### GET /api/v1/audit-logs
Search the audit trail

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| page | query | integer | no | default: 1 |
| page_size | query | integer | no | default: 25 |
| user_id | query | integer or null | no |  |
| module | query | string or null | no |  |
| record_ref | query | string or null | no |  |
| from | query | string or null | no | Start date YYYY-MM-DD (inclusive) |
| to | query | string or null | no |  |

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "items": [
    {
      "id": 1,
      "occurred_at": "2026-11-29T10:15:00+05:00",
      "user_id": 1,
      "username": "devadmin",
      "action": "create",
      "module": "sales",
      "record_ref": "SAL-1042",
      "new_values": {
        "net_total": "75000.00"
      }
    }
  ],
  "total": 2,
  "page": 1,
  "page_size": 25
}
```

