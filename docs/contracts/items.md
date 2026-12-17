<!-- compact -->
# API contract: items

Axios baseURL already ends with /api/v1. If a path below starts with /api/v1, drop that prefix in code.
Money and quantity are strings. Dates are YYYY-MM-DD. Backend is a stub (X-AISA-Stub: true).

## Module: items

### GET /api/v1/items
List Item

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| page | query | integer | no | default: 1 |
| page_size | query | integer | no | default: 25 |
| search | query | string or null | no | Searches code, name, brand, model |
| sort | query | string or null | no | Field name, `-` prefix for descending |

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "items": [
    {
      "id": 17,
      "code": "DT017",
      "name": "Dining Table 6-Seater (Sheesham)",
      "category_id": 1,
      "category": {
        "id": 1,
        "name": "Dining Tables"
      },
      "unit_id": 1,
      "unit": {
        "id": 1,
        "short_name": "pc"
      },
      "brand": "Royal",
      "model": "RT-6",
      "purchase_price": "55000.00",
      "sale_price": "78000.00",
      "min_stock": "2.00",
      "stock_quantity": "5.00",
      "average_cost": "54200.00",
      "stock_value": "271000.00",
      "is_low_stock": false,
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

### POST /api/v1/items
Create Item

**Request body** (application/json, required)

[table #1]
| field | type | required | notes |
|---|---|---|---|
| code | string or null | no | Auto from category prefix if empty |
| name | string | yes |  |
| category_id | integer | yes | Record id |
| unit_id | integer | yes | Record id |
| brand | string or null | no |  |
| model | string or null | no |  |
| purchase_price | string | no | pattern: ^-?\d{1,12}(\.\d{1,2})?$; default: "0.00"; Money as a string with up to 2 decimals, e.g. "1250.00" |
| sale_price | string | no | pattern: ^-?\d{1,12}(\.\d{1,2})?$; default: "0.00"; Money as a string with up to 2 decimals, e.g. "1250.00" |
| min_stock | string | no | pattern: ^\d{1,10}(\.\d{1,2})?$; default: "0.00"; Quantity as a string with up to 2 decimals, e.g. "3.00" |

Example from API:
```json
{
  "brand": "Royal",
  "category_id": 1,
  "min_stock": "2.00",
  "model": "RT-6",
  "name": "Dining Table 6-Seater (Sheesham)",
  "purchase_price": "55000.00",
  "sale_price": "78000.00",
  "unit_id": 1
}
```

**Response 201** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "id": 17,
  "code": "DT017",
  "name": "Dining Table 6-Seater (Sheesham)",
  "category_id": 1,
  "category": {
    "id": 1,
    "name": "Dining Tables"
  },
  "unit_id": 1,
  "unit": {
    "id": 1,
    "short_name": "pc"
  },
  "brand": "Royal",
  "model": "RT-6",
  "purchase_price": "55000.00",
  "sale_price": "78000.00",
  "min_stock": "2.00",
  "stock_quantity": "5.00",
  "average_cost": "54200.00",
  "stock_value": "271000.00",
  "is_low_stock": false,
  "is_active": true,
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

### GET /api/v1/items/{item_id}
Get Item

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| item_id | path | integer | yes |  |

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "id": 17,
  "code": "DT017",
  "name": "Dining Table 6-Seater (Sheesham)",
  "category_id": 1,
  "category": {
    "id": 1,
    "name": "Dining Tables"
  },
  "unit_id": 1,
  "unit": {
    "id": 1,
    "short_name": "pc"
  },
  "brand": "Royal",
  "model": "RT-6",
  "purchase_price": "55000.00",
  "sale_price": "78000.00",
  "min_stock": "2.00",
  "stock_quantity": "5.00",
  "average_cost": "54200.00",
  "stock_value": "271000.00",
  "is_low_stock": false,
  "is_active": true,
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

### PUT /api/v1/items/{item_id}
Update Item

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| item_id | path | integer | yes |  |

**Request body** (application/json, required)

[table #2]
| field | type | required | notes |
|---|---|---|---|
| code | string or null | no | Auto from category prefix if empty |
| name | string | yes |  |
| category_id | integer | yes | Record id |
| unit_id | integer | yes | Record id |
| brand | string or null | no |  |
| model | string or null | no |  |
| purchase_price | string | no | pattern: ^-?\d{1,12}(\.\d{1,2})?$; default: "0.00"; Money as a string with up to 2 decimals, e.g. "1250.00" |
| sale_price | string | no | pattern: ^-?\d{1,12}(\.\d{1,2})?$; default: "0.00"; Money as a string with up to 2 decimals, e.g. "1250.00" |
| min_stock | string | no | pattern: ^\d{1,10}(\.\d{1,2})?$; default: "0.00"; Quantity as a string with up to 2 decimals, e.g. "3.00" |
| version | integer | yes | The `version` you received; mismatch → 409 STALE_VERSION |

Example from API:
```json
{
  "brand": "Royal",
  "category_id": 1,
  "min_stock": "2.00",
  "model": "RT-6",
  "name": "Dining Table 6-Seater (Sheesham)",
  "purchase_price": "55000.00",
  "sale_price": "78000.00",
  "unit_id": 1
}
```

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "id": 17,
  "code": "DT017",
  "name": "Dining Table 6-Seater (Sheesham)",
  "category_id": 1,
  "category": {
    "id": 1,
    "name": "Dining Tables"
  },
  "unit_id": 1,
  "unit": {
    "id": 1,
    "short_name": "pc"
  },
  "brand": "Royal",
  "model": "RT-6",
  "purchase_price": "55000.00",
  "sale_price": "78000.00",
  "min_stock": "2.00",
  "stock_quantity": "5.00",
  "average_cost": "54200.00",
  "stock_value": "271000.00",
  "is_low_stock": false,
  "is_active": true,
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

### POST /api/v1/items/{item_id}/activate
Activate Item

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| item_id | path | integer | yes |  |

**Response 200** (application/json)

(no fields; type: object)

### POST /api/v1/items/{item_id}/deactivate
Deactivate Item

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| item_id | path | integer | yes |  |

**Response 200** (application/json)

(no fields; type: object)

### GET /api/v1/items/{item_id}/price-history
Sale price history

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| item_id | path | integer | yes |  |

**Response 200** (application/json)

(no fields; type: array of any)

Example from API:
```json
[
  {
    "date": "2026-10-01",
    "old_sale_price": "75000.00",
    "new_sale_price": "78000.00",
    "changed_by": {
      "id": 1,
      "full_name": "Dev Admin"
    }
  }
]
```

### POST /api/v1/items/import
Bulk import items (multipart/form-data, field `file`; stub ignores the file)

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "total_rows": 3,
  "imported": 2,
  "errors": [
    {
      "row": 4,
      "field": "category",
      "message": "Category 'Sofa' not found"
    }
  ]
}
```

### GET /api/v1/items/import-template
Download the item import template (xlsx)

**Response 200** (application/json)

(no fields; type: any)

