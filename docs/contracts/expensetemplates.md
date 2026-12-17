<!-- compact -->
# API contract: expense-templates

Axios baseURL already ends with /api/v1. If a path below starts with /api/v1, drop that prefix in code.
Money and quantity are strings. Dates are YYYY-MM-DD. Backend is a stub (X-AISA-Stub: true).

## Module: expense-templates

### GET /api/v1/expense-templates
List Expense template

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
      "name": "Monthly rent",
      "account_id": 40,
      "amount": "45000.00",
      "payment_mode": "cash",
      "cash_account_id": 1,
      "remarks": "Shop rent",
      "is_active": true,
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

### POST /api/v1/expense-templates
Create Expense template

**Request body** (application/json, required)

| field | type | required | notes |
|---|---|---|---|
| name | string | yes |  |
| account_id | integer | yes | Record id |
| amount | string | yes | pattern: ^-?\d{1,12}(\.\d{1,2})?$; Money as a string with up to 2 decimals, e.g. "1250.00" |
| payment_mode | string | yes | enum: "cash", "party" |
| cash_account_id | integer or null | no | Record id |
| party_id | integer or null | no | Record id |
| remarks | string or null | no |  |

Example from API:
```json
{
  "account_id": 40,
  "amount": "45000.00",
  "cash_account_id": 1,
  "name": "Monthly rent",
  "payment_mode": "cash",
  "remarks": "Shop rent"
}
```

**Response 201** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "id": 1,
  "name": "Monthly rent",
  "account_id": 40,
  "amount": "45000.00",
  "payment_mode": "cash",
  "cash_account_id": 1,
  "remarks": "Shop rent",
  "is_active": true,
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

### GET /api/v1/expense-templates/{item_id}
Get Expense template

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
  "name": "Monthly rent",
  "account_id": 40,
  "amount": "45000.00",
  "payment_mode": "cash",
  "cash_account_id": 1,
  "remarks": "Shop rent",
  "is_active": true,
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

### PUT /api/v1/expense-templates/{item_id}
Update Expense template

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| item_id | path | integer | yes |  |

**Request body** (application/json, required)

| field | type | required | notes |
|---|---|---|---|
| name | string | yes |  |
| account_id | integer | yes | Record id |
| amount | string | yes | pattern: ^-?\d{1,12}(\.\d{1,2})?$; Money as a string with up to 2 decimals, e.g. "1250.00" |
| payment_mode | string | yes | enum: "cash", "party" |
| cash_account_id | integer or null | no | Record id |
| party_id | integer or null | no | Record id |
| remarks | string or null | no |  |
| version | integer | yes | The `version` you received; mismatch → 409 STALE_VERSION |

Example from API:
```json
{
  "account_id": 40,
  "amount": "45000.00",
  "cash_account_id": 1,
  "name": "Monthly rent",
  "payment_mode": "cash",
  "remarks": "Shop rent"
}
```

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "id": 1,
  "name": "Monthly rent",
  "account_id": 40,
  "amount": "45000.00",
  "payment_mode": "cash",
  "cash_account_id": 1,
  "remarks": "Shop rent",
  "is_active": true,
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

### POST /api/v1/expense-templates/{item_id}/activate
Activate Expense template

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| item_id | path | integer | yes |  |

**Response 200** (application/json)

(no fields; type: object)

### POST /api/v1/expense-templates/{item_id}/deactivate
Deactivate Expense template

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| item_id | path | integer | yes |  |

**Response 200** (application/json)

(no fields; type: object)

