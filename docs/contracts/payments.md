<!-- compact -->
# API contract: payments

Axios baseURL already ends with /api/v1. If a path below starts with /api/v1, drop that prefix in code.
Money and quantity are strings. Dates are YYYY-MM-DD. Backend is a stub (X-AISA-Stub: true).

## Module: payments

### GET /api/v1/payments
List Payment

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
      "number": "PAY-0001",
      "date": "2026-11-29",
      "party_id": 2,
      "party": {
        "id": 2,
        "code": "S0001",
        "name": "Chiniot Wood Works"
      },
      "cash_account_id": 2,
      "amount": "50000.00",
      "discount_received": "1000.00",
      "allocation_mode": "manual",
      "allocations": [
        {
          "purchase_id": 201,
          "purchase_number": "PUR-0201",
          "outstanding_before": "100000.00",
          "amount": "51000.00"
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

### POST /api/v1/payments
Create Payment

**Request body** (application/json, required)

[table #1]
| field | type | required | notes |
|---|---|---|---|
| date | string (date) | yes |  |
| party_id | integer | yes | Record id |
| cash_account_id | integer | yes | Record id |
| amount | string | yes | pattern: ^-?\d{1,12}(\.\d{1,2})?$; Money as a string with up to 2 decimals, e.g. "1250.00" |
| discount_received | string | no | pattern: ^-?\d{1,12}(\.\d{1,2})?$; default: "0.00"; Posted to Discount Received (FR-228) |
| allocation_mode | string | no | enum: "oldest_first", "manual"; default: "oldest_first" |
| allocations | array of object | no | default: [] |
| allocations[].purchase_id | integer | yes | Record id |
| allocations[].amount | string | yes | pattern: ^-?\d{1,12}(\.\d{1,2})?$; Money as a string with up to 2 decimals, e.g. "1250.00" |
| excess_to_advance_confirmed | boolean | no | default: false |
| remarks | string or null | no |  |

Example from API:
```json
{
  "allocation_mode": "manual",
  "allocations": [
    {
      "amount": "51000.00",
      "purchase_id": 201
    }
  ],
  "amount": "50000.00",
  "cash_account_id": 2,
  "date": "2026-11-29",
  "discount_received": "1000.00",
  "excess_to_advance_confirmed": false,
  "party_id": 2
}
```

**Response 201** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "id": 1,
  "number": "PAY-0001",
  "date": "2026-11-29",
  "party_id": 2,
  "party": {
    "id": 2,
    "code": "S0001",
    "name": "Chiniot Wood Works"
  },
  "cash_account_id": 2,
  "amount": "50000.00",
  "discount_received": "1000.00",
  "allocation_mode": "manual",
  "allocations": [
    {
      "purchase_id": 201,
      "purchase_number": "PUR-0201",
      "outstanding_before": "100000.00",
      "amount": "51000.00"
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

### GET /api/v1/payments/{item_id}
Get Payment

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
  "number": "PAY-0001",
  "date": "2026-11-29",
  "party_id": 2,
  "party": {
    "id": 2,
    "code": "S0001",
    "name": "Chiniot Wood Works"
  },
  "cash_account_id": 2,
  "amount": "50000.00",
  "discount_received": "1000.00",
  "allocation_mode": "manual",
  "allocations": [
    {
      "purchase_id": 201,
      "purchase_number": "PUR-0201",
      "outstanding_before": "100000.00",
      "amount": "51000.00"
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

### POST /api/v1/payments/{item_id}/cancel
Cancel Payment (reversal)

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
  "number": "PAY-0001",
  "date": "2026-11-29",
  "party_id": 2,
  "party": {
    "id": 2,
    "code": "S0001",
    "name": "Chiniot Wood Works"
  },
  "cash_account_id": 2,
  "amount": "50000.00",
  "discount_received": "1000.00",
  "allocation_mode": "manual",
  "allocations": [
    {
      "purchase_id": 201,
      "purchase_number": "PUR-0201",
      "outstanding_before": "100000.00",
      "amount": "51000.00"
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

