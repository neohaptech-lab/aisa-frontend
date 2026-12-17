<!-- compact -->
# API contract: advances

Axios baseURL already ends with /api/v1. If a path below starts with /api/v1, drop that prefix in code.
Money and quantity are strings. Dates are YYYY-MM-DD. Backend is a stub (X-AISA-Stub: true).

## Module: advances

### GET /api/v1/advances
List Advance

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
      "number": "ADV-0001",
      "date": "2026-11-20",
      "party_id": 1,
      "party": {
        "id": 1,
        "code": "C0001",
        "name": "Ahmed Khan"
      },
      "kind": "received",
      "amount": "5000.00",
      "adjusted": "5000.00",
      "refunded": "0.00",
      "balance": "0.00",
      "cash_account_id": 1,
      "remarks": "Booking for dining set",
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

### POST /api/v1/advances
Create Advance

**Request body** (application/json, required)

| field | type | required | notes |
|---|---|---|---|
| date | string (date) | yes |  |
| party_id | integer | yes | Record id |
| kind | string | yes | enum: "received", "paid"; received = from customer, paid = to supplier |
| amount | string | yes | pattern: ^-?\d{1,12}(\.\d{1,2})?$; Money as a string with up to 2 decimals, e.g. "1250.00" |
| cash_account_id | integer | yes | Record id |
| remarks | string or null | no |  |

Example from API:
```json
{
  "amount": "5000.00",
  "cash_account_id": 1,
  "date": "2026-11-20",
  "kind": "received",
  "party_id": 1,
  "remarks": "Booking for dining set"
}
```

**Response 201** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "id": 1,
  "number": "ADV-0001",
  "date": "2026-11-20",
  "party_id": 1,
  "party": {
    "id": 1,
    "code": "C0001",
    "name": "Ahmed Khan"
  },
  "kind": "received",
  "amount": "5000.00",
  "adjusted": "5000.00",
  "refunded": "0.00",
  "balance": "0.00",
  "cash_account_id": 1,
  "remarks": "Booking for dining set",
  "status": "posted",
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

### GET /api/v1/advances/{item_id}
Get Advance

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
  "number": "ADV-0001",
  "date": "2026-11-20",
  "party_id": 1,
  "party": {
    "id": 1,
    "code": "C0001",
    "name": "Ahmed Khan"
  },
  "kind": "received",
  "amount": "5000.00",
  "adjusted": "5000.00",
  "refunded": "0.00",
  "balance": "0.00",
  "cash_account_id": 1,
  "remarks": "Booking for dining set",
  "status": "posted",
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

### POST /api/v1/advances/{item_id}/cancel
Cancel Advance (reversal)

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
  "number": "ADV-0001",
  "date": "2026-11-20",
  "party_id": 1,
  "party": {
    "id": 1,
    "code": "C0001",
    "name": "Ahmed Khan"
  },
  "kind": "received",
  "amount": "5000.00",
  "adjusted": "5000.00",
  "refunded": "0.00",
  "balance": "0.00",
  "cash_account_id": 1,
  "remarks": "Booking for dining set",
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

