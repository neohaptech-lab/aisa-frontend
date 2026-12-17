<!-- compact -->
# API contract: receipts

Axios baseURL already ends with /api/v1. If a path below starts with /api/v1, drop that prefix in code.
Money and quantity are strings. Dates are YYYY-MM-DD. Backend is a stub (X-AISA-Stub: true).

## Module: receipts

### GET /api/v1/receipts
List Receipt

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| page | query | integer | no | default: 1 |
| page_size | query | integer | no | default: 25 |
| search | query | string or null | no | Searches name, code, number |
| sort | query | string or null | no | Field name, `-` prefix for descending |

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "items": [
    {
      "id": 1,
      "number": "RCP-0001",
      "date": "2026-11-29",
      "party_id": 1,
      "party": {
        "id": 1,
        "code": "C0001",
        "name": "Ahmed Khan"
      },
      "cash_account_id": 1,
      "amount": "20000.00",
      "discount_allowed": "500.00",
      "allocation_mode": "oldest_first",
      "allocations": [
        {
          "sale_id": 1042,
          "sale_number": "SAL-1042",
          "outstanding_before": "30000.00",
          "amount": "20500.00"
        }
      ],
      "excess_to_advance": "0.00",
      "status": "posted",
      "version": 1,
      "created_at": "2026-11-29T10:15:00+05:00",
      "created_by": {
        "id": 1,
        "full_name": "Dev Admin"
      }
    }
  ],
  "total": 1,
  "page": 1,
  "page_size": 25
}
```

### POST /api/v1/receipts
Create Receipt

**Request body** (application/json, required)

[table #1]
| field | type | required | notes |
|---|---|---|---|
| date | string (date) | yes |  |
| party_id | integer | yes | Record id |
| cash_account_id | integer | yes | Record id |
| amount | string | yes | pattern: ^-?\d{1,12}(\.\d{1,2})?$; Money as a string with up to 2 decimals, e.g. "1250.00" |
| discount_allowed | string | no | pattern: ^-?\d{1,12}(\.\d{1,2})?$; default: "0.00"; Posted to Sales Discount (FR-227) |
| allocation_mode | string | no | enum: "oldest_first", "manual"; default: "oldest_first" |
| allocations | array of object | no | default: []; Only for manual mode |
| allocations[].sale_id | integer | yes | Record id |
| allocations[].amount | string | yes | pattern: ^-?\d{1,12}(\.\d{1,2})?$; Money as a string with up to 2 decimals, e.g. "1250.00" |
| excess_to_advance_confirmed | boolean | no | default: false; True = keep any extra as customer advance |
| remarks | string or null | no |  |

Example from API:
```json
{
  "allocation_mode": "oldest_first",
  "allocations": [],
  "amount": "20000.00",
  "cash_account_id": 1,
  "date": "2026-11-29",
  "discount_allowed": "500.00",
  "excess_to_advance_confirmed": false,
  "party_id": 1
}
```

**Response 201** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "id": 1,
  "number": "RCP-0001",
  "date": "2026-11-29",
  "party_id": 1,
  "party": {
    "id": 1,
    "code": "C0001",
    "name": "Ahmed Khan"
  },
  "cash_account_id": 1,
  "amount": "20000.00",
  "discount_allowed": "500.00",
  "allocation_mode": "oldest_first",
  "allocations": [
    {
      "sale_id": 1042,
      "sale_number": "SAL-1042",
      "outstanding_before": "30000.00",
      "amount": "20500.00"
    }
  ],
  "excess_to_advance": "0.00",
  "status": "posted",
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

### GET /api/v1/receipts/{item_id}
Get Receipt

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| item_id | path | integer | yes |  |

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "id": 1,
  "number": "RCP-0001",
  "date": "2026-11-29",
  "party_id": 1,
  "party": {
    "id": 1,
    "code": "C0001",
    "name": "Ahmed Khan"
  },
  "cash_account_id": 1,
  "amount": "20000.00",
  "discount_allowed": "500.00",
  "allocation_mode": "oldest_first",
  "allocations": [
    {
      "sale_id": 1042,
      "sale_number": "SAL-1042",
      "outstanding_before": "30000.00",
      "amount": "20500.00"
    }
  ],
  "excess_to_advance": "0.00",
  "status": "posted",
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

### POST /api/v1/receipts/{item_id}/cancel
Cancel Receipt (reversal)

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| item_id | path | integer | yes |  |

**Request body** (application/json, required)

| field | type | required | notes |
|---|---|---|---|
| reason | string | yes | Why it is being cancelled (required, goes to the audit log) |

Example from API:
```json
{
  "reason": "Entered by mistake"
}
```

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "id": 1,
  "number": "RCP-0001",
  "date": "2026-11-29",
  "party_id": 1,
  "party": {
    "id": 1,
    "code": "C0001",
    "name": "Ahmed Khan"
  },
  "cash_account_id": 1,
  "amount": "20000.00",
  "discount_allowed": "500.00",
  "allocation_mode": "oldest_first",
  "allocations": [
    {
      "sale_id": 1042,
      "sale_number": "SAL-1042",
      "outstanding_before": "30000.00",
      "amount": "20500.00"
    }
  ],
  "excess_to_advance": "0.00",
  "status": "cancelled",
  "cancel_reason": "Entered by mistake",
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

