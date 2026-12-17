<!-- compact -->
# API contract: cash-accounts

Axios baseURL already ends with /api/v1. If a path below starts with /api/v1, drop that prefix in code.
Money and quantity are strings. Dates are YYYY-MM-DD. Backend is a stub (X-AISA-Stub: true).

## Module: cash-accounts

### GET /api/v1/cash-accounts
List Cash account

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| page | query | integer | no | default: 1 |
| page_size | query | integer | no | default: 25 |
| search | query | string or null | no | Searches name, bank_name |
| sort | query | string or null | no | Field name, `-` prefix for descending |

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "items": [
    {
      "id": 1,
      "name": "Cash in Hand",
      "kind": "cash",
      "account": {
        "id": 3,
        "code": "1001",
        "name": "Cash in Hand"
      },
      "balance": "180000.00",
      "is_active": true,
      "version": 1,
      "created_at": "2026-11-29T10:15:00+05:00",
      "created_by": {
        "id": 1,
        "full_name": "Dev Admin"
      }
    }
  ],
  "total": 3,
  "page": 1,
  "page_size": 25
}
```

### POST /api/v1/cash-accounts
Create Cash account

**Request body** (application/json, required)

| field | type | required | notes |
|---|---|---|---|
| name | string | yes |  |
| kind | string | yes | enum: "cash", "bank", "wallet" |
| bank_name | string or null | no |  |
| account_number | string or null | no |  |

Example from API:
```json
{
  "account_number": "1234-5678901",
  "bank_name": "HBL",
  "kind": "bank",
  "name": "HBL - Current"
}
```

**Response 201** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "id": 1,
  "name": "Cash in Hand",
  "kind": "cash",
  "account": {
    "id": 3,
    "code": "1001",
    "name": "Cash in Hand"
  },
  "balance": "180000.00",
  "is_active": true,
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

### GET /api/v1/cash-accounts/{item_id}
Get Cash account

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
  "name": "Cash in Hand",
  "kind": "cash",
  "account": {
    "id": 3,
    "code": "1001",
    "name": "Cash in Hand"
  },
  "balance": "180000.00",
  "is_active": true,
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

### PUT /api/v1/cash-accounts/{item_id}
Update Cash account

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| item_id | path | integer | yes |  |

**Request body** (application/json, required)

| field | type | required | notes |
|---|---|---|---|
| name | string | yes |  |
| kind | string | yes | enum: "cash", "bank", "wallet" |
| bank_name | string or null | no |  |
| account_number | string or null | no |  |
| version | integer | yes | The `version` you received; mismatch → 409 STALE_VERSION |

Example from API:
```json
{
  "account_number": "1234-5678901",
  "bank_name": "HBL",
  "kind": "bank",
  "name": "HBL - Current"
}
```

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "id": 1,
  "name": "Cash in Hand",
  "kind": "cash",
  "account": {
    "id": 3,
    "code": "1001",
    "name": "Cash in Hand"
  },
  "balance": "180000.00",
  "is_active": true,
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

### POST /api/v1/cash-accounts/{item_id}/activate
Activate Cash account

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| item_id | path | integer | yes |  |

**Response 200** (application/json)

(no fields; type: object)

### POST /api/v1/cash-accounts/{item_id}/deactivate
Deactivate Cash account

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| item_id | path | integer | yes |  |

**Response 200** (application/json)

(no fields; type: object)

