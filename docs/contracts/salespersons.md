<!-- compact -->
# API contract: salespersons

Axios baseURL already ends with /api/v1. If a path below starts with /api/v1, drop that prefix in code.
Money and quantity are strings. Dates are YYYY-MM-DD. Backend is a stub (X-AISA-Stub: true).

## Module: salespersons

### GET /api/v1/salespersons
List Salesperson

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
      "name": "Bilal (Agent)",
      "phone": "0333-4444444",
      "commission_basis": "percent_of_net_sale",
      "commission_value": "2.00",
      "is_active": true,
      "version": 1,
      "created_at": "2026-11-29T10:15:00+05:00",
      "created_by": {
        "id": 1,
        "full_name": "Dev Admin"
      }
    }
  ],
  "total": 2,
  "page": 1,
  "page_size": 25
}
```

### POST /api/v1/salespersons
Create Salesperson

**Request body** (application/json, required)

| field | type | required | notes |
|---|---|---|---|
| name | string | yes |  |
| phone | string or null | no |  |
| party_id | integer or null | no | Record id |
| commission_basis | string | yes | enum: "percent_of_net_sale", "percent_of_gross_profit", "fixed_per_item" |
| commission_value | string | yes | pattern: ^-?\d{1,12}(\.\d{1,2})?$; Percent for percent bases, amount for fixed_per_item |

Example from API:
```json
{
  "commission_basis": "percent_of_net_sale",
  "commission_value": "2.00",
  "name": "Bilal (Agent)",
  "phone": "0333-4444444"
}
```

**Response 201** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "id": 1,
  "name": "Bilal (Agent)",
  "phone": "0333-4444444",
  "commission_basis": "percent_of_net_sale",
  "commission_value": "2.00",
  "is_active": true,
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

### GET /api/v1/salespersons/{item_id}
Get Salesperson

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
  "name": "Bilal (Agent)",
  "phone": "0333-4444444",
  "commission_basis": "percent_of_net_sale",
  "commission_value": "2.00",
  "is_active": true,
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

### PUT /api/v1/salespersons/{item_id}
Update Salesperson

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| item_id | path | integer | yes |  |

**Request body** (application/json, required)

| field | type | required | notes |
|---|---|---|---|
| name | string | yes |  |
| phone | string or null | no |  |
| party_id | integer or null | no | Record id |
| commission_basis | string | yes | enum: "percent_of_net_sale", "percent_of_gross_profit", "fixed_per_item" |
| commission_value | string | yes | pattern: ^-?\d{1,12}(\.\d{1,2})?$; Percent for percent bases, amount for fixed_per_item |
| version | integer | yes | The `version` you received; mismatch → 409 STALE_VERSION |

Example from API:
```json
{
  "commission_basis": "percent_of_net_sale",
  "commission_value": "2.00",
  "name": "Bilal (Agent)",
  "phone": "0333-4444444"
}
```

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "id": 1,
  "name": "Bilal (Agent)",
  "phone": "0333-4444444",
  "commission_basis": "percent_of_net_sale",
  "commission_value": "2.00",
  "is_active": true,
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

### POST /api/v1/salespersons/{item_id}/activate
Activate Salesperson

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| item_id | path | integer | yes |  |

**Response 200** (application/json)

(no fields; type: object)

### POST /api/v1/salespersons/{item_id}/deactivate
Deactivate Salesperson

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| item_id | path | integer | yes |  |

**Response 200** (application/json)

(no fields; type: object)

