<!-- compact -->
# API contract: commissions

Axios baseURL already ends with /api/v1. If a path below starts with /api/v1, drop that prefix in code.
Money and quantity are strings. Dates are YYYY-MM-DD. Backend is a stub (X-AISA-Stub: true).

## Module: commissions

### GET /api/v1/commissions/statement
Commission statement per salesperson

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| salesperson_id | query | integer | yes |  |
| from | query | string or null | no | Start date YYYY-MM-DD (inclusive) |
| to | query | string or null | no |  |

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "salesperson": {
    "id": 1,
    "name": "Bilal (Agent)"
  },
  "from": "2026-11-01",
  "to": "2026-11-30",
  "opening_balance": "0.00",
  "rows": [
    {
      "date": "2026-11-28",
      "number": "SAL-1042",
      "source": "sale",
      "sale_amount": "75000.00",
      "commission_earned": "1500.00",
      "commission_reversed": "0.00",
      "commission_paid": "0.00",
      "balance": "1500.00"
    }
  ],
  "total_earned": "1500.00",
  "total_reversed": "0.00",
  "total_paid": "0.00",
  "closing_balance": "1500.00"
}
```

