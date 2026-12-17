<!-- compact -->
# API contract: expenses

Axios baseURL already ends with /api/v1. If a path below starts with /api/v1, drop that prefix in code.
Money and quantity are strings. Dates are YYYY-MM-DD. Backend is a stub (X-AISA-Stub: true).

## Module: expenses

### GET /api/v1/expenses
List Expense

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| page | query | integer | no | default: 1 |
| page_size | query | integer | no | default: 25 |
| search | query | string or null | no | Searches number, remarks |
| sort | query | string or null | no | Field name, `-` prefix for descending |

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "items": [
    {
      "id": 1,
      "number": "EXP-0001",
      "date": "2026-11-05",
      "account_id": 40,
      "account": {
        "id": 40,
        "code": "5101",
        "name": "Rent"
      },
      "nature": "indirect",
      "amount": "45000.00",
      "payment_mode": "cash",
      "cash_account_id": 1,
      "remarks": "November rent",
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

### POST /api/v1/expenses
Create Expense

**Request body** (application/json, required)

| field | type | required | notes |
|---|---|---|---|
| date | string (date) | yes |  |
| account_id | integer | yes | Expense account; Direct/Indirect comes from the account |
| amount | string | yes | pattern: ^-?\d{1,12}(\.\d{1,2})?$; Money as a string with up to 2 decimals, e.g. "1250.00" |
| payment_mode | string | yes | enum: "cash", "party"; cash = paid now, party = payable |
| cash_account_id | integer or null | no | Record id |
| party_id | integer or null | no | Record id |
| template_id | integer or null | no | Record id |
| remarks | string or null | no |  |

Example from API:
```json
{
  "account_id": 40,
  "amount": "45000.00",
  "cash_account_id": 1,
  "date": "2026-11-05",
  "payment_mode": "cash",
  "remarks": "November rent"
}
```

**Response 201** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "id": 1,
  "number": "EXP-0001",
  "date": "2026-11-05",
  "account_id": 40,
  "account": {
    "id": 40,
    "code": "5101",
    "name": "Rent"
  },
  "nature": "indirect",
  "amount": "45000.00",
  "payment_mode": "cash",
  "cash_account_id": 1,
  "remarks": "November rent",
  "status": "posted",
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

### GET /api/v1/expenses/{item_id}
Get Expense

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
  "number": "EXP-0001",
  "date": "2026-11-05",
  "account_id": 40,
  "account": {
    "id": 40,
    "code": "5101",
    "name": "Rent"
  },
  "nature": "indirect",
  "amount": "45000.00",
  "payment_mode": "cash",
  "cash_account_id": 1,
  "remarks": "November rent",
  "status": "posted",
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

### POST /api/v1/expenses/{item_id}/cancel
Cancel Expense (reversal)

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
  "number": "EXP-0001",
  "date": "2026-11-05",
  "account_id": 40,
  "account": {
    "id": 40,
    "code": "5101",
    "name": "Rent"
  },
  "nature": "indirect",
  "amount": "45000.00",
  "payment_mode": "cash",
  "cash_account_id": 1,
  "remarks": "November rent",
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

