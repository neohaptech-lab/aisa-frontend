<!-- compact -->
# API contract: item-sets

Axios baseURL already ends with /api/v1. If a path below starts with /api/v1, drop that prefix in code.
Money and quantity are strings. Dates are YYYY-MM-DD. Backend is a stub (X-AISA-Stub: true).

## Module: item-sets

### GET /api/v1/item-sets
List Item set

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
      "code": "SET-BED-01",
      "name": "Bedroom Set (King)",
      "is_active": true,
      "lines": [
        {
          "item_id": 21,
          "item": {
            "id": 21,
            "code": "BD004",
            "name": "King Bed (Deco Paint)"
          },
          "quantity": "1.00"
        },
        {
          "item_id": 30,
          "item": {
            "id": 30,
            "code": "ST002",
            "name": "Side Table"
          },
          "quantity": "2.00"
        }
      ],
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

### POST /api/v1/item-sets
Create Item set

**Request body** (application/json, required)

| field | type | required | notes |
|---|---|---|---|
| code | string | yes |  |
| name | string | yes |  |
| lines | array of object | yes |  |
| lines[].item_id | integer | yes | Record id |
| lines[].quantity | string | yes | pattern: ^\d{1,10}(\.\d{1,2})?$; Quantity as a string with up to 2 decimals, e.g. "3.00" |

Example from API:
```json
{
  "code": "SET-BED-01",
  "lines": [
    {
      "item_id": 21,
      "quantity": "1.00"
    },
    {
      "item_id": 30,
      "quantity": "2.00"
    }
  ],
  "name": "Bedroom Set (King)"
}
```

**Response 201** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "id": 1,
  "code": "SET-BED-01",
  "name": "Bedroom Set (King)",
  "is_active": true,
  "lines": [
    {
      "item_id": 21,
      "item": {
        "id": 21,
        "code": "BD004",
        "name": "King Bed (Deco Paint)"
      },
      "quantity": "1.00"
    },
    {
      "item_id": 30,
      "item": {
        "id": 30,
        "code": "ST002",
        "name": "Side Table"
      },
      "quantity": "2.00"
    }
  ],
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

### GET /api/v1/item-sets/{item_id}
Get Item set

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
  "code": "SET-BED-01",
  "name": "Bedroom Set (King)",
  "is_active": true,
  "lines": [
    {
      "item_id": 21,
      "item": {
        "id": 21,
        "code": "BD004",
        "name": "King Bed (Deco Paint)"
      },
      "quantity": "1.00"
    },
    {
      "item_id": 30,
      "item": {
        "id": 30,
        "code": "ST002",
        "name": "Side Table"
      },
      "quantity": "2.00"
    }
  ],
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

### PUT /api/v1/item-sets/{item_id}
Update Item set

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| item_id | path | integer | yes |  |

**Request body** (application/json, required)

| field | type | required | notes |
|---|---|---|---|
| code | string | yes |  |
| name | string | yes |  |
| lines | array of object | yes |  |
| lines[].item_id | integer | yes | Record id |
| lines[].quantity | string | yes | pattern: ^\d{1,10}(\.\d{1,2})?$; Quantity as a string with up to 2 decimals, e.g. "3.00" |
| version | integer | yes | The `version` you received; mismatch → 409 STALE_VERSION |

Example from API:
```json
{
  "code": "SET-BED-01",
  "lines": [
    {
      "item_id": 21,
      "quantity": "1.00"
    },
    {
      "item_id": 30,
      "quantity": "2.00"
    }
  ],
  "name": "Bedroom Set (King)"
}
```

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "id": 1,
  "code": "SET-BED-01",
  "name": "Bedroom Set (King)",
  "is_active": true,
  "lines": [
    {
      "item_id": 21,
      "item": {
        "id": 21,
        "code": "BD004",
        "name": "King Bed (Deco Paint)"
      },
      "quantity": "1.00"
    },
    {
      "item_id": 30,
      "item": {
        "id": 30,
        "code": "ST002",
        "name": "Side Table"
      },
      "quantity": "2.00"
    }
  ],
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

### POST /api/v1/item-sets/{item_id}/activate
Activate Item set

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| item_id | path | integer | yes |  |

**Response 200** (application/json)

(no fields; type: object)

### POST /api/v1/item-sets/{item_id}/deactivate
Deactivate Item set

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| item_id | path | integer | yes |  |

**Response 200** (application/json)

(no fields; type: object)

### GET /api/v1/item-sets/{set_id}/expand
Expand a set into item lines (put them in the sale/purchase grid)

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| set_id | path | integer | yes |  |
| quantity | query | string | no | default: "1"; How many sets |

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "item_set_id": 1,
  "quantity": "1",
  "lines": [
    {
      "item_id": 21,
      "code": "BD004",
      "name": "King Bed (Deco Paint)",
      "quantity": "1.00",
      "sale_price": "95000.00",
      "purchase_price": "62000.00",
      "stock_quantity": "1.00",
      "average_cost": "61500.00"
    },
    {
      "item_id": 30,
      "code": "ST002",
      "name": "Side Table",
      "quantity": "2.00",
      "sale_price": "12000.00",
      "purchase_price": "8000.00",
      "stock_quantity": "6.00",
      "average_cost": "7900.00"
    }
  ]
}
```

