# API contract: items, stock, parties

Axios baseURL already ends with /api/v1. If a path below starts with /api/v1, drop that prefix in code.
Money and quantity are strings. Dates are YYYY-MM-DD. Backend is a stub (X-AISA-Stub: true).

## Module: items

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

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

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

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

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

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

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

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

### POST /api/v1/item-sets/{item_id}/activate
Activate Item set

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| item_id | path | integer | yes |  |

**Response 200** (application/json)

(no fields; type: object)

Example (generated placeholder, trust the table):
```json
{}
```

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

### POST /api/v1/item-sets/{item_id}/deactivate
Deactivate Item set

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| item_id | path | integer | yes |  |

**Response 200** (application/json)

(no fields; type: object)

Example (generated placeholder, trust the table):
```json
{}
```

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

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

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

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

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

### POST /api/v1/items
Create Item

**Request body** (application/json, required)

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

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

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

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

### PUT /api/v1/items/{item_id}
Update Item

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| item_id | path | integer | yes |  |

**Request body** (application/json, required)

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

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

### POST /api/v1/items/{item_id}/activate
Activate Item

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| item_id | path | integer | yes |  |

**Response 200** (application/json)

(no fields; type: object)

Example (generated placeholder, trust the table):
```json
{}
```

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

### POST /api/v1/items/{item_id}/deactivate
Deactivate Item

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| item_id | path | integer | yes |  |

**Response 200** (application/json)

(no fields; type: object)

Example (generated placeholder, trust the table):
```json
{}
```

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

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

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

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

Example (generated placeholder, trust the table):
```json
null
```

## Module: stock

### GET /api/v1/opening-stock
Get opening stock

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "as_on": "2026-07-01",
  "lines": [
    {
      "item_id": 17,
      "item": {
        "id": 17,
        "code": "DT017",
        "name": "Dining Table 6-Seater (Sheesham)"
      },
      "quantity": "3.00",
      "unit_cost": "53000.00",
      "value": "159000.00"
    }
  ],
  "total_value": "159000.00",
  "status": "draft",
  "version": 1
}
```

### PUT /api/v1/opening-stock
Update opening stock

**Request body** (application/json, required)

| field | type | required | notes |
|---|---|---|---|
| as_on | string (date) | yes |  |
| lines | array of object | yes |  |
| lines[].item_id | integer | yes | Record id |
| lines[].quantity | string | yes | pattern: ^\d{1,10}(\.\d{1,2})?$; Quantity as a string with up to 2 decimals, e.g. "3.00" |
| lines[].unit_cost | string | yes | pattern: ^-?\d{1,12}(\.\d{1,2})?$; Money as a string with up to 2 decimals, e.g. "1250.00" |
| version | integer | yes | The `version` you received; mismatch → 409 STALE_VERSION |

Example from API:
```json
{
  "as_on": "2026-07-01",
  "lines": [
    {
      "item_id": 17,
      "quantity": "3.00",
      "unit_cost": "53000.00"
    }
  ],
  "version": 1
}
```

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "as_on": "2026-07-01",
  "lines": [
    {
      "item_id": 17,
      "item": {
        "id": 17,
        "code": "DT017",
        "name": "Dining Table 6-Seater (Sheesham)"
      },
      "quantity": "3.00",
      "unit_cost": "53000.00",
      "value": "159000.00"
    }
  ],
  "total_value": "159000.00",
  "status": "draft",
  "version": 1
}
```

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

### POST /api/v1/opening-stock/post
Post opening stock to Inventory vs Opening Balance Equity

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "as_on": "2026-07-01",
  "lines": [
    {
      "item_id": 17,
      "item": {
        "id": 17,
        "code": "DT017",
        "name": "Dining Table 6-Seater (Sheesham)"
      },
      "quantity": "3.00",
      "unit_cost": "53000.00",
      "value": "159000.00"
    }
  ],
  "total_value": "159000.00",
  "status": "posted",
  "version": 1
}
```

### GET /api/v1/stock/adjustments
List Stock adjustment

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
      "number": "ADJ-0001",
      "date": "2026-11-15",
      "reason": "damage",
      "remarks": "Glass top broken in transit",
      "lines": [
        {
          "item_id": 17,
          "item": {
            "id": 17,
            "code": "DT017",
            "name": "Dining Table 6-Seater (Sheesham)"
          },
          "direction": "decrease",
          "quantity": "1.00",
          "unit_cost": "54500.00",
          "amount": "54500.00"
        }
      ],
      "total_increase": "0.00",
      "total_decrease": "54500.00",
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

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

### POST /api/v1/stock/adjustments
Create Stock adjustment

**Request body** (application/json, required)

| field | type | required | notes |
|---|---|---|---|
| date | string (date) | yes |  |
| reason | string | yes | enum: "damage", "loss", "shortage", "excess", "count_correction", "other" |
| remarks | string | yes | Required (FR-75) |
| lines | array of object | yes |  |
| lines[].item_id | integer | yes | Record id |
| lines[].direction | string | yes | enum: "increase", "decrease" |
| lines[].quantity | string | yes | pattern: ^\d{1,10}(\.\d{1,2})?$; Quantity as a string with up to 2 decimals, e.g. "3.00" |

Example from API:
```json
{
  "date": "2026-11-15",
  "lines": [
    {
      "direction": "decrease",
      "item_id": 17,
      "quantity": "1.00"
    }
  ],
  "reason": "damage",
  "remarks": "Glass top broken in transit"
}
```

**Response 201** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "id": 1,
  "number": "ADJ-0001",
  "date": "2026-11-15",
  "reason": "damage",
  "remarks": "Glass top broken in transit",
  "lines": [
    {
      "item_id": 17,
      "item": {
        "id": 17,
        "code": "DT017",
        "name": "Dining Table 6-Seater (Sheesham)"
      },
      "direction": "decrease",
      "quantity": "1.00",
      "unit_cost": "54500.00",
      "amount": "54500.00"
    }
  ],
  "total_increase": "0.00",
  "total_decrease": "54500.00",
  "status": "posted",
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

### GET /api/v1/stock/adjustments/{item_id}
Get Stock adjustment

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
  "number": "ADJ-0001",
  "date": "2026-11-15",
  "reason": "damage",
  "remarks": "Glass top broken in transit",
  "lines": [
    {
      "item_id": 17,
      "item": {
        "id": 17,
        "code": "DT017",
        "name": "Dining Table 6-Seater (Sheesham)"
      },
      "direction": "decrease",
      "quantity": "1.00",
      "unit_cost": "54500.00",
      "amount": "54500.00"
    }
  ],
  "total_increase": "0.00",
  "total_decrease": "54500.00",
  "status": "posted",
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

### POST /api/v1/stock/adjustments/{item_id}/cancel
Cancel Stock adjustment (reversal)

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
  "number": "ADJ-0001",
  "date": "2026-11-15",
  "reason": "damage",
  "remarks": "Glass top broken in transit",
  "lines": [
    {
      "item_id": 17,
      "item": {
        "id": 17,
        "code": "DT017",
        "name": "Dining Table 6-Seater (Sheesham)"
      },
      "direction": "decrease",
      "quantity": "1.00",
      "unit_cost": "54500.00",
      "amount": "54500.00"
    }
  ],
  "total_increase": "0.00",
  "total_decrease": "54500.00",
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

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

### GET /api/v1/stock/counts
List Stock count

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
      "date": "2026-11-30",
      "status": "counting",
      "lines": [
        {
          "item_id": 17,
          "item": {
            "id": 17,
            "code": "DT017",
            "name": "Dining Table 6-Seater (Sheesham)"
          },
          "system_quantity": "5.00",
          "counted_quantity": "4.00",
          "difference": "-1.00"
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

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

### POST /api/v1/stock/counts
Create Stock count

**Request body** (application/json, required)

| field | type | required | notes |
|---|---|---|---|
| date | string (date) | yes |  |
| category_id | integer or null | no | Record id |
| lines | array of object | no | default: [] |
| lines[].item_id | integer | yes | Record id |
| lines[].counted_quantity | string | yes | pattern: ^\d{1,10}(\.\d{1,2})?$; Quantity as a string with up to 2 decimals, e.g. "3.00" |

Example from API:
```json
{
  "date": "2026-11-30",
  "lines": [
    {
      "counted_quantity": "4.00",
      "item_id": 17
    }
  ]
}
```

**Response 201** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "id": 1,
  "date": "2026-11-30",
  "status": "counting",
  "lines": [
    {
      "item_id": 17,
      "item": {
        "id": 17,
        "code": "DT017",
        "name": "Dining Table 6-Seater (Sheesham)"
      },
      "system_quantity": "5.00",
      "counted_quantity": "4.00",
      "difference": "-1.00"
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

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

### POST /api/v1/stock/counts/{count_id}/confirm
Create adjustments for count differences

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| count_id | path | integer | yes |  |

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "count_id": 1,
  "status": "confirmed",
  "adjustment": {
    "id": 1,
    "number": "ADJ-0001",
    "date": "2026-11-15",
    "reason": "damage",
    "remarks": "Glass top broken in transit",
    "lines": [
      {
        "item_id": 17,
        "item": {
          "id": 17,
          "code": "DT017",
          "name": "Dining Table 6-Seater (Sheesham)"
        },
        "direction": "decrease",
        "quantity": "1.00",
        "unit_cost": "54500.00",
        "amount": "54500.00"
      }
    ],
    "total_increase": "0.00",
    "total_decrease": "54500.00",
    "status": "posted",
    "version": 1,
    "created_at": "2026-11-29T10:15:00+05:00",
    "created_by": {
      "id": 1,
      "full_name": "Dev Admin"
    }
  }
}
```

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

### GET /api/v1/stock/counts/{item_id}
Get Stock count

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
  "date": "2026-11-30",
  "status": "counting",
  "lines": [
    {
      "item_id": 17,
      "item": {
        "id": 17,
        "code": "DT017",
        "name": "Dining Table 6-Seater (Sheesham)"
      },
      "system_quantity": "5.00",
      "counted_quantity": "4.00",
      "difference": "-1.00"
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

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

### PUT /api/v1/stock/counts/{item_id}
Update Stock count

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| item_id | path | integer | yes |  |

**Request body** (application/json, required)

| field | type | required | notes |
|---|---|---|---|
| date | string (date) | yes |  |
| category_id | integer or null | no | Record id |
| lines | array of object | no | default: [] |
| lines[].item_id | integer | yes | Record id |
| lines[].counted_quantity | string | yes | pattern: ^\d{1,10}(\.\d{1,2})?$; Quantity as a string with up to 2 decimals, e.g. "3.00" |
| version | integer | yes | The `version` you received; mismatch → 409 STALE_VERSION |

Example from API:
```json
{
  "date": "2026-11-30",
  "lines": [
    {
      "counted_quantity": "4.00",
      "item_id": 17
    }
  ]
}
```

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "id": 1,
  "date": "2026-11-30",
  "status": "counting",
  "lines": [
    {
      "item_id": 17,
      "item": {
        "id": 17,
        "code": "DT017",
        "name": "Dining Table 6-Seater (Sheesham)"
      },
      "system_quantity": "5.00",
      "counted_quantity": "4.00",
      "difference": "-1.00"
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

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

### GET /api/v1/stock/items/{item_id}/ledger
Item stock ledger

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| item_id | path | integer | yes |  |
| from | query | string or null | no | Start date YYYY-MM-DD (inclusive) |
| to | query | string or null | no |  |

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "item": {
    "id": 17,
    "code": "DT017",
    "name": "Dining Table 6-Seater (Sheesham)"
  },
  "from": "2026-11-01",
  "to": "2026-11-30",
  "opening_quantity": "3.00",
  "opening_value": "159000.00",
  "rows": [
    {
      "date": "2026-11-10",
      "number": "PUR-0201",
      "source": "purchase",
      "source_id": 201,
      "quantity_in": "3.00",
      "quantity_out": "0.00",
      "unit_cost": "56000.00",
      "balance_quantity": "6.00",
      "balance_value": "327000.00",
      "average_cost": "54500.00"
    },
    {
      "date": "2026-11-28",
      "number": "SAL-1042",
      "source": "sale",
      "source_id": 1042,
      "quantity_in": "0.00",
      "quantity_out": "1.00",
      "unit_cost": "54500.00",
      "balance_quantity": "5.00",
      "balance_value": "272500.00",
      "average_cost": "54500.00"
    }
  ],
  "closing_quantity": "5.00",
  "closing_value": "272500.00"
}
```

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

### GET /api/v1/stock/low
Items at or below minimum stock

**Response 200** (application/json)

(no fields; type: array of any)

Example from API:
```json
[
  {
    "id": 21,
    "code": "BD004",
    "legacy_code": "ITM-88",
    "name": "King Bed (Deco Paint)",
    "category_id": 2,
    "category": {
      "id": 2,
      "name": "Beds"
    },
    "unit_id": 1,
    "unit": {
      "id": 1,
      "short_name": "pc"
    },
    "purchase_price": "62000.00",
    "sale_price": "95000.00",
    "min_stock": "1.00",
    "stock_quantity": "1.00",
    "average_cost": "61500.00",
    "stock_value": "61500.00",
    "is_low_stock": true,
    "is_active": true,
    "version": 1,
    "created_at": "2026-11-29T10:15:00+05:00",
    "created_by": {
      "id": 1,
      "full_name": "Dev Admin"
    }
  }
]
```

## Module: parties

### GET /api/v1/parties
List / search parties

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| page | query | integer | no | default: 1 |
| page_size | query | integer | no | default: 25 |
| search | query | string or null | no | Name, code, legacy code, phone or CNIC |
| sort | query | string or null | no | code, name, created_at; `-` = desc |
| is_customer | query | boolean or null | no |  |
| is_supplier | query | boolean or null | no |  |
| is_loan_party | query | boolean or null | no |  |
| is_active | query | boolean or null | no |  |

**Response 200** (application/json)

| field | type | required | notes |
|---|---|---|---|
| items | array of object | yes |  |
| items[].version | integer | yes |  |
| items[].created_at | string (date-time) | yes |  |
| items[].created_by | object or null | no |  |
| items[].created_by.id | integer | yes |  |
| items[].created_by.full_name | string | yes |  |
| items[].updated_at | string (date-time) or null | no |  |
| items[].id | integer | yes |  |
| items[].code | string | yes |  |
| items[].legacy_code | string or null | yes |  |
| items[].name | string | yes |  |
| items[].is_customer | boolean | yes |  |
| items[].is_supplier | boolean | yes |  |
| items[].is_loan_party | boolean | yes |  |
| items[].is_walk_in | boolean | yes |  |
| items[].phone | string or null | yes |  |
| items[].cnic | string or null | yes |  |
| items[].address | string or null | yes |  |
| items[].credit_limit | string or null | yes |  |
| items[].opening_balance | string | yes |  |
| items[].opening_side | string | yes | enum: "debit", "credit" |
| items[].opening_journal_id | integer or null | yes |  |
| items[].is_active | boolean | yes |  |
| items[].balances | object | yes |  |
| items[].balances.receivable | string | yes |  |
| items[].balances.payable | string | yes |  |
| items[].balances.advance_received | string | yes |  |
| items[].balances.advance_paid | string | yes |  |
| items[].balances.loan_given | string | yes |  |
| items[].balances.loan_taken | string | yes |  |
| items[].balances.net | string | yes |  |
| items[].balances.net_side | string | yes | enum: "debit", "credit" |
| items[].warnings | array of object | no | Create/update only: duplicate phone or CNIC (FR-53) |
| items[].warnings[].code | string | yes |  |
| items[].warnings[].message | string | yes |  |
| items[].warnings[].line | integer or null | no |  |
| total | integer | yes |  |
| page | integer | yes |  |
| page_size | integer | yes |  |

Example (generated placeholder, trust the table):
```json
{
  "items": [
    {
      "version": 1,
      "created_at": "2026-12-11T10:00:00",
      "created_by": {
        "id": 1,
        "full_name": "string"
      },
      "updated_at": "2026-12-11T10:00:00",
      "id": 1,
      "code": "string",
      "legacy_code": "string",
      "name": "string",
      "is_customer": true,
      "is_supplier": true,
      "is_loan_party": true,
      "is_walk_in": true,
      "phone": "string",
      "cnic": "string",
      "address": "string",
      "credit_limit": "1250.00",
      "opening_balance": "1250.00",
      "opening_side": "debit",
      "opening_journal_id": 1,
      "is_active": true,
      "balances": {
        "receivable": "1250.00",
        "payable": "1250.00",
        "advance_received": "1250.00",
        "advance_paid": "1250.00",
        "loan_given": "string",
        "loan_taken": "string",
        "net": "string",
        "net_side": "debit"
      },
      "warnings": [
        {
          "code": "string",
          "message": "string",
          "line": 1
        }
      ]
    }
  ],
  "total": 1,
  "page": 1,
  "page_size": 1
}
```

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

### POST /api/v1/parties
Add party (opening balance posts to the ledger)

**Request body** (application/json, required)

| field | type | required | notes |
|---|---|---|---|
| code | string or null | no | Empty = next C0001 / S0001 / L0001 by the first type (customer, supplier, loan party) |
| legacy_code | string or null | no |  |
| name | string | yes |  |
| is_customer | boolean | no | default: false |
| is_supplier | boolean | no | default: false |
| is_loan_party | boolean | no | default: false |
| phone | string or null | no |  |
| cnic | string or null | no | pattern: ^(\d{5}-\d{7}-\d/\d{13})$; 13 digits, with or without dashes; saved as 35202-7654321-3 |
| address | string or null | no |  |
| credit_limit | string or null | no | pattern: ^-?\d{1,12}(\.\d{1,2})?$; Customers only (FR-54) |
| opening_balance | string | no | pattern: ^-?\d{1,12}(\.\d{1,2})?$; default: "0.00"; Go-live balance (FR-50); posted against Opening Balance Equity on the opening-balances date |
| opening_side | string | no | enum: "debit", "credit"; default: "debit"; debit = the party owes us (receivable / loan given / advance paid); credit = we owe the party (payable / loan taken / ad |

Example from API:
```json
{
  "address": "Model Town, Lahore",
  "cnic": "35202-7654321-3",
  "credit_limit": "100000.00",
  "is_customer": true,
  "is_loan_party": false,
  "is_supplier": false,
  "name": "Ahmed Khan",
  "opening_balance": "15000.00",
  "opening_side": "debit",
  "phone": "0321-5555555"
}
```

**Response 201** (application/json)

| field | type | required | notes |
|---|---|---|---|
| version | integer | yes |  |
| created_at | string (date-time) | yes |  |
| created_by | object or null | no |  |
| created_by.id | integer | yes |  |
| created_by.full_name | string | yes |  |
| updated_at | string (date-time) or null | no |  |
| id | integer | yes |  |
| code | string | yes |  |
| legacy_code | string or null | yes |  |
| name | string | yes |  |
| is_customer | boolean | yes |  |
| is_supplier | boolean | yes |  |
| is_loan_party | boolean | yes |  |
| is_walk_in | boolean | yes |  |
| phone | string or null | yes |  |
| cnic | string or null | yes |  |
| address | string or null | yes |  |
| credit_limit | string or null | yes |  |
| opening_balance | string | yes |  |
| opening_side | string | yes | enum: "debit", "credit" |
| opening_journal_id | integer or null | yes |  |
| is_active | boolean | yes |  |
| balances | object | yes |  |
| balances.receivable | string | yes |  |
| balances.payable | string | yes |  |
| balances.advance_received | string | yes |  |
| balances.advance_paid | string | yes |  |
| balances.loan_given | string | yes |  |
| balances.loan_taken | string | yes |  |
| balances.net | string | yes |  |
| balances.net_side | string | yes | enum: "debit", "credit" |
| warnings | array of object | no | Create/update only: duplicate phone or CNIC (FR-53) |
| warnings[].code | string | yes |  |
| warnings[].message | string | yes |  |
| warnings[].line | integer or null | no |  |

Example (generated placeholder, trust the table):
```json
{
  "version": 1,
  "created_at": "2026-12-11T10:00:00",
  "created_by": {
    "id": 1,
    "full_name": "string"
  },
  "updated_at": "2026-12-11T10:00:00",
  "id": 1,
  "code": "string",
  "legacy_code": "string",
  "name": "string",
  "is_customer": true,
  "is_supplier": true,
  "is_loan_party": true,
  "is_walk_in": true,
  "phone": "string",
  "cnic": "string",
  "address": "string",
  "credit_limit": "1250.00",
  "opening_balance": "1250.00",
  "opening_side": "debit",
  "opening_journal_id": 1,
  "is_active": true,
  "balances": {
    "receivable": "1250.00",
    "payable": "1250.00",
    "advance_received": "1250.00",
    "advance_paid": "1250.00",
    "loan_given": "string",
    "loan_taken": "string",
    "net": "string",
    "net_side": "debit"
  },
  "warnings": [
    {
      "code": "string",
      "message": "string",
      "line": 1
    }
  ]
}
```

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

### GET /api/v1/parties/{party_id}
Get party

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| party_id | path | integer | yes |  |

**Response 200** (application/json)

| field | type | required | notes |
|---|---|---|---|
| version | integer | yes |  |
| created_at | string (date-time) | yes |  |
| created_by | object or null | no |  |
| created_by.id | integer | yes |  |
| created_by.full_name | string | yes |  |
| updated_at | string (date-time) or null | no |  |
| id | integer | yes |  |
| code | string | yes |  |
| legacy_code | string or null | yes |  |
| name | string | yes |  |
| is_customer | boolean | yes |  |
| is_supplier | boolean | yes |  |
| is_loan_party | boolean | yes |  |
| is_walk_in | boolean | yes |  |
| phone | string or null | yes |  |
| cnic | string or null | yes |  |
| address | string or null | yes |  |
| credit_limit | string or null | yes |  |
| opening_balance | string | yes |  |
| opening_side | string | yes | enum: "debit", "credit" |
| opening_journal_id | integer or null | yes |  |
| is_active | boolean | yes |  |
| balances | object | yes |  |
| balances.receivable | string | yes |  |
| balances.payable | string | yes |  |
| balances.advance_received | string | yes |  |
| balances.advance_paid | string | yes |  |
| balances.loan_given | string | yes |  |
| balances.loan_taken | string | yes |  |
| balances.net | string | yes |  |
| balances.net_side | string | yes | enum: "debit", "credit" |
| warnings | array of object | no | Create/update only: duplicate phone or CNIC (FR-53) |
| warnings[].code | string | yes |  |
| warnings[].message | string | yes |  |
| warnings[].line | integer or null | no |  |

Example (generated placeholder, trust the table):
```json
{
  "version": 1,
  "created_at": "2026-12-11T10:00:00",
  "created_by": {
    "id": 1,
    "full_name": "string"
  },
  "updated_at": "2026-12-11T10:00:00",
  "id": 1,
  "code": "string",
  "legacy_code": "string",
  "name": "string",
  "is_customer": true,
  "is_supplier": true,
  "is_loan_party": true,
  "is_walk_in": true,
  "phone": "string",
  "cnic": "string",
  "address": "string",
  "credit_limit": "1250.00",
  "opening_balance": "1250.00",
  "opening_side": "debit",
  "opening_journal_id": 1,
  "is_active": true,
  "balances": {
    "receivable": "1250.00",
    "payable": "1250.00",
    "advance_received": "1250.00",
    "advance_paid": "1250.00",
    "loan_given": "string",
    "loan_taken": "string",
    "net": "string",
    "net_side": "debit"
  },
  "warnings": [
    {
      "code": "string",
      "message": "string",
      "line": 1
    }
  ]
}
```

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

### PUT /api/v1/parties/{party_id}
Update party

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| party_id | path | integer | yes |  |

**Request body** (application/json, required)

| field | type | required | notes |
|---|---|---|---|
| code | string or null | no | Empty = keep the code |
| legacy_code | string or null | no |  |
| name | string | yes |  |
| is_customer | boolean | no | default: false |
| is_supplier | boolean | no | default: false |
| is_loan_party | boolean | no | default: false |
| phone | string or null | no |  |
| cnic | string or null | no | pattern: ^(\d{5}-\d{7}-\d/\d{13})$; 13 digits, with or without dashes; saved as 35202-7654321-3 |
| address | string or null | no |  |
| credit_limit | string or null | no | pattern: ^-?\d{1,12}(\.\d{1,2})?$; Customers only (FR-54) |
| opening_balance | string | no | pattern: ^-?\d{1,12}(\.\d{1,2})?$; default: "0.00"; Go-live balance (FR-50); posted against Opening Balance Equity on the opening-balances date |
| opening_side | string | no | enum: "debit", "credit"; default: "debit"; debit = the party owes us (receivable / loan given / advance paid); credit = we owe the party (payable / loan taken / ad |
| version | integer | yes | The `version` you received; mismatch → 409 STALE_VERSION |

Example from API:
```json
{
  "address": "Model Town, Lahore",
  "cnic": "35202-7654321-3",
  "code": "C0001",
  "credit_limit": "100000.00",
  "is_customer": true,
  "is_loan_party": false,
  "is_supplier": false,
  "name": "Ahmed Khan",
  "opening_balance": "15000.00",
  "opening_side": "debit",
  "phone": "0321-5555555",
  "version": 1
}
```

**Response 200** (application/json)

| field | type | required | notes |
|---|---|---|---|
| version | integer | yes |  |
| created_at | string (date-time) | yes |  |
| created_by | object or null | no |  |
| created_by.id | integer | yes |  |
| created_by.full_name | string | yes |  |
| updated_at | string (date-time) or null | no |  |
| id | integer | yes |  |
| code | string | yes |  |
| legacy_code | string or null | yes |  |
| name | string | yes |  |
| is_customer | boolean | yes |  |
| is_supplier | boolean | yes |  |
| is_loan_party | boolean | yes |  |
| is_walk_in | boolean | yes |  |
| phone | string or null | yes |  |
| cnic | string or null | yes |  |
| address | string or null | yes |  |
| credit_limit | string or null | yes |  |
| opening_balance | string | yes |  |
| opening_side | string | yes | enum: "debit", "credit" |
| opening_journal_id | integer or null | yes |  |
| is_active | boolean | yes |  |
| balances | object | yes |  |
| balances.receivable | string | yes |  |
| balances.payable | string | yes |  |
| balances.advance_received | string | yes |  |
| balances.advance_paid | string | yes |  |
| balances.loan_given | string | yes |  |
| balances.loan_taken | string | yes |  |
| balances.net | string | yes |  |
| balances.net_side | string | yes | enum: "debit", "credit" |
| warnings | array of object | no | Create/update only: duplicate phone or CNIC (FR-53) |
| warnings[].code | string | yes |  |
| warnings[].message | string | yes |  |
| warnings[].line | integer or null | no |  |

Example (generated placeholder, trust the table):
```json
{
  "version": 1,
  "created_at": "2026-12-11T10:00:00",
  "created_by": {
    "id": 1,
    "full_name": "string"
  },
  "updated_at": "2026-12-11T10:00:00",
  "id": 1,
  "code": "string",
  "legacy_code": "string",
  "name": "string",
  "is_customer": true,
  "is_supplier": true,
  "is_loan_party": true,
  "is_walk_in": true,
  "phone": "string",
  "cnic": "string",
  "address": "string",
  "credit_limit": "1250.00",
  "opening_balance": "1250.00",
  "opening_side": "debit",
  "opening_journal_id": 1,
  "is_active": true,
  "balances": {
    "receivable": "1250.00",
    "payable": "1250.00",
    "advance_received": "1250.00",
    "advance_paid": "1250.00",
    "loan_given": "string",
    "loan_taken": "string",
    "net": "string",
    "net_side": "debit"
  },
  "warnings": [
    {
      "code": "string",
      "message": "string",
      "line": 1
    }
  ]
}
```

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

### POST /api/v1/parties/{party_id}/activate
Activate party

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| party_id | path | integer | yes |  |

**Response 200** (application/json)

| field | type | required | notes |
|---|---|---|---|
| version | integer | yes |  |
| created_at | string (date-time) | yes |  |
| created_by | object or null | no |  |
| created_by.id | integer | yes |  |
| created_by.full_name | string | yes |  |
| updated_at | string (date-time) or null | no |  |
| id | integer | yes |  |
| code | string | yes |  |
| legacy_code | string or null | yes |  |
| name | string | yes |  |
| is_customer | boolean | yes |  |
| is_supplier | boolean | yes |  |
| is_loan_party | boolean | yes |  |
| is_walk_in | boolean | yes |  |
| phone | string or null | yes |  |
| cnic | string or null | yes |  |
| address | string or null | yes |  |
| credit_limit | string or null | yes |  |
| opening_balance | string | yes |  |
| opening_side | string | yes | enum: "debit", "credit" |
| opening_journal_id | integer or null | yes |  |
| is_active | boolean | yes |  |
| balances | object | yes |  |
| balances.receivable | string | yes |  |
| balances.payable | string | yes |  |
| balances.advance_received | string | yes |  |
| balances.advance_paid | string | yes |  |
| balances.loan_given | string | yes |  |
| balances.loan_taken | string | yes |  |
| balances.net | string | yes |  |
| balances.net_side | string | yes | enum: "debit", "credit" |
| warnings | array of object | no | Create/update only: duplicate phone or CNIC (FR-53) |
| warnings[].code | string | yes |  |
| warnings[].message | string | yes |  |
| warnings[].line | integer or null | no |  |

Example (generated placeholder, trust the table):
```json
{
  "version": 1,
  "created_at": "2026-12-11T10:00:00",
  "created_by": {
    "id": 1,
    "full_name": "string"
  },
  "updated_at": "2026-12-11T10:00:00",
  "id": 1,
  "code": "string",
  "legacy_code": "string",
  "name": "string",
  "is_customer": true,
  "is_supplier": true,
  "is_loan_party": true,
  "is_walk_in": true,
  "phone": "string",
  "cnic": "string",
  "address": "string",
  "credit_limit": "1250.00",
  "opening_balance": "1250.00",
  "opening_side": "debit",
  "opening_journal_id": 1,
  "is_active": true,
  "balances": {
    "receivable": "1250.00",
    "payable": "1250.00",
    "advance_received": "1250.00",
    "advance_paid": "1250.00",
    "loan_given": "string",
    "loan_taken": "string",
    "net": "string",
    "net_side": "debit"
  },
  "warnings": [
    {
      "code": "string",
      "message": "string",
      "line": 1
    }
  ]
}
```

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

### GET /api/v1/parties/{party_id}/balances
Receivable, payable, advance and loan balances (FR-57)

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| party_id | path | integer | yes |  |
| as_on | query | string (date) or null | no | Default: all entries up to now |

**Response 200** (application/json)

| field | type | required | notes |
|---|---|---|---|
| receivable | string | yes |  |
| payable | string | yes |  |
| advance_received | string | yes |  |
| advance_paid | string | yes |  |
| loan_given | string | yes |  |
| loan_taken | string | yes |  |
| net | string | yes |  |
| net_side | string | yes | enum: "debit", "credit" |

Example (generated placeholder, trust the table):
```json
{
  "receivable": "1250.00",
  "payable": "1250.00",
  "advance_received": "1250.00",
  "advance_paid": "1250.00",
  "loan_given": "string",
  "loan_taken": "string",
  "net": "string",
  "net_side": "debit"
}
```

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

### POST /api/v1/parties/{party_id}/deactivate
Deactivate party

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| party_id | path | integer | yes |  |

**Response 200** (application/json)

| field | type | required | notes |
|---|---|---|---|
| version | integer | yes |  |
| created_at | string (date-time) | yes |  |
| created_by | object or null | no |  |
| created_by.id | integer | yes |  |
| created_by.full_name | string | yes |  |
| updated_at | string (date-time) or null | no |  |
| id | integer | yes |  |
| code | string | yes |  |
| legacy_code | string or null | yes |  |
| name | string | yes |  |
| is_customer | boolean | yes |  |
| is_supplier | boolean | yes |  |
| is_loan_party | boolean | yes |  |
| is_walk_in | boolean | yes |  |
| phone | string or null | yes |  |
| cnic | string or null | yes |  |
| address | string or null | yes |  |
| credit_limit | string or null | yes |  |
| opening_balance | string | yes |  |
| opening_side | string | yes | enum: "debit", "credit" |
| opening_journal_id | integer or null | yes |  |
| is_active | boolean | yes |  |
| balances | object | yes |  |
| balances.receivable | string | yes |  |
| balances.payable | string | yes |  |
| balances.advance_received | string | yes |  |
| balances.advance_paid | string | yes |  |
| balances.loan_given | string | yes |  |
| balances.loan_taken | string | yes |  |
| balances.net | string | yes |  |
| balances.net_side | string | yes | enum: "debit", "credit" |
| warnings | array of object | no | Create/update only: duplicate phone or CNIC (FR-53) |
| warnings[].code | string | yes |  |
| warnings[].message | string | yes |  |
| warnings[].line | integer or null | no |  |

Example (generated placeholder, trust the table):
```json
{
  "version": 1,
  "created_at": "2026-12-11T10:00:00",
  "created_by": {
    "id": 1,
    "full_name": "string"
  },
  "updated_at": "2026-12-11T10:00:00",
  "id": 1,
  "code": "string",
  "legacy_code": "string",
  "name": "string",
  "is_customer": true,
  "is_supplier": true,
  "is_loan_party": true,
  "is_walk_in": true,
  "phone": "string",
  "cnic": "string",
  "address": "string",
  "credit_limit": "1250.00",
  "opening_balance": "1250.00",
  "opening_side": "debit",
  "opening_journal_id": 1,
  "is_active": true,
  "balances": {
    "receivable": "1250.00",
    "payable": "1250.00",
    "advance_received": "1250.00",
    "advance_paid": "1250.00",
    "loan_given": "string",
    "loan_taken": "string",
    "net": "string",
    "net_side": "debit"
  },
  "warnings": [
    {
      "code": "string",
      "message": "string",
      "line": 1
    }
  ]
}
```

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

### GET /api/v1/parties/{party_id}/ledger
Party ledger / statement of account (FR-58)

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| party_id | path | integer | yes |  |
| from | query | string (date) or null | no | Default: fiscal-year start |
| to | query | string (date) or null | no | Default: today |
| with_items | query | boolean | no | default: false |

**Response 200** (application/json)

| field | type | required | notes |
|---|---|---|---|
| party | object | yes | Small embedded object next to an `_id` field. |
| party.id | integer | yes |  |
| party.code | string | yes |  |
| party.name | string | yes |  |
| from | string (date) | yes |  |
| to | string (date) | yes |  |
| opening_balance | string | yes |  |
| opening_side | string | yes | enum: "debit", "credit" |
| rows | array of object | yes |  |
| rows[].date | string (date) | yes |  |
| rows[].journal_id | integer | yes |  |
| rows[].journal_number | string | yes |  |
| rows[].number | string | yes | Source document number (e.g. SAL-1042), else the JV number |
| rows[].source | string | yes |  |
| rows[].source_id | integer or null | yes |  |
| rows[].ref_no | string or null | yes |  |
| rows[].narration | string | yes |  |
| rows[].account | object | yes | Small embedded object next to an `_id` field. |
| rows[].account.id | integer | yes |  |
| rows[].account.code | string | yes |  |
| rows[].account.name | string | yes |  |
| rows[].balance_type | string | yes | enum: "receivable", "payable", "advance_received", "advance_paid", "loan_given", "loan_taken", "other" |
| rows[].remarks | string or null | yes |  |
| rows[].debit | string | yes |  |
| rows[].credit | string | yes |  |
| rows[].balance | string | yes |  |
| rows[].balance_side | string | yes | enum: "debit", "credit" |
| rows[].items | array of object or null | no | Item lines when `with_items=true` (sales/purchases, Phase 5/6) |
| total_debit | string | yes |  |
| total_credit | string | yes |  |
| closing_balance | string | yes |  |
| closing_side | string | yes | enum: "debit", "credit" |
| balances | object | yes |  |
| balances.receivable | string | yes |  |
| balances.payable | string | yes |  |
| balances.advance_received | string | yes |  |
| balances.advance_paid | string | yes |  |
| balances.loan_given | string | yes |  |
| balances.loan_taken | string | yes |  |
| balances.net | string | yes |  |
| balances.net_side | string | yes | enum: "debit", "credit" |

Example (generated placeholder, trust the table):
```json
{
  "party": {
    "id": 1,
    "code": "string",
    "name": "string"
  },
  "from": "2026-12-11",
  "to": "2026-12-11",
  "opening_balance": "1250.00",
  "opening_side": "debit",
  "rows": [
    {
      "date": "2026-12-11",
      "journal_id": 1,
      "journal_number": "string",
      "number": "string",
      "source": "string",
      "source_id": 1,
      "ref_no": "string",
      "narration": "string",
      "account": {
        "id": 1,
        "code": "string",
        "name": "string"
      },
      "balance_type": "receivable",
      "remarks": "string",
      "debit": "string",
      "credit": "string",
      "balance": "1250.00",
      "balance_side": "debit",
      "items": [
        {}
      ]
    }
  ],
  "total_debit": "1250.00",
  "total_credit": "1250.00",
  "closing_balance": "1250.00",
  "closing_side": "debit",
  "balances": {
    "receivable": "1250.00",
    "payable": "1250.00",
    "advance_received": "1250.00",
    "advance_paid": "1250.00",
    "loan_given": "string",
    "loan_taken": "string",
    "net": "string",
    "net_side": "debit"
  }
}
```

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

### GET /api/v1/parties/{party_id}/outstanding
Open sales/purchases for allocation (filled from Phase 5/6)

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| party_id | path | integer | yes |  |
| kind | query | string | no | enum: "sale", "purchase"; default: "sale" |

**Response 200** (application/json)

| field | type | required | notes |
|---|---|---|---|
| [].document_type | string | yes |  |
| [].document_id | integer | yes |  |
| [].number | string | yes |  |
| [].date | string (date) | yes |  |
| [].total | string | yes |  |
| [].outstanding | string | yes |  |
| [].age_days | integer | yes |  |

Example (generated placeholder, trust the table):
```json
[
  {
    "document_type": "string",
    "document_id": 1,
    "number": "string",
    "date": "2026-12-11",
    "total": "1250.00",
    "outstanding": "string",
    "age_days": 1
  }
]
```

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

### GET /api/v1/parties/check-duplicate
Parties with the same phone or CNIC (warning only, FR-53)

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| phone | query | string or null | no |  |
| cnic | query | string or null | no |  |
| exclude_id | query | integer or null | no | The party being edited |

**Response 200** (application/json)

| field | type | required | notes |
|---|---|---|---|
| matches | array of object | yes |  |
| matches[].id | integer | yes |  |
| matches[].code | string | yes |  |
| matches[].name | string | yes |  |
| matches[].matched_on | string | yes | enum: "phone", "cnic" |

Example (generated placeholder, trust the table):
```json
{
  "matches": [
    {
      "id": 1,
      "code": "string",
      "name": "string",
      "matched_on": "phone"
    }
  ]
}
```

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

### GET /api/v1/parties/walk-in
The Walk-in Customer

**Response 200** (application/json)

| field | type | required | notes |
|---|---|---|---|
| version | integer | yes |  |
| created_at | string (date-time) | yes |  |
| created_by | object or null | no |  |
| created_by.id | integer | yes |  |
| created_by.full_name | string | yes |  |
| updated_at | string (date-time) or null | no |  |
| id | integer | yes |  |
| code | string | yes |  |
| legacy_code | string or null | yes |  |
| name | string | yes |  |
| is_customer | boolean | yes |  |
| is_supplier | boolean | yes |  |
| is_loan_party | boolean | yes |  |
| is_walk_in | boolean | yes |  |
| phone | string or null | yes |  |
| cnic | string or null | yes |  |
| address | string or null | yes |  |
| credit_limit | string or null | yes |  |
| opening_balance | string | yes |  |
| opening_side | string | yes | enum: "debit", "credit" |
| opening_journal_id | integer or null | yes |  |
| is_active | boolean | yes |  |
| balances | object | yes |  |
| balances.receivable | string | yes |  |
| balances.payable | string | yes |  |
| balances.advance_received | string | yes |  |
| balances.advance_paid | string | yes |  |
| balances.loan_given | string | yes |  |
| balances.loan_taken | string | yes |  |
| balances.net | string | yes |  |
| balances.net_side | string | yes | enum: "debit", "credit" |
| warnings | array of object | no | Create/update only: duplicate phone or CNIC (FR-53) |
| warnings[].code | string | yes |  |
| warnings[].message | string | yes |  |
| warnings[].line | integer or null | no |  |

Example (generated placeholder, trust the table):
```json
{
  "version": 1,
  "created_at": "2026-12-11T10:00:00",
  "created_by": {
    "id": 1,
    "full_name": "string"
  },
  "updated_at": "2026-12-11T10:00:00",
  "id": 1,
  "code": "string",
  "legacy_code": "string",
  "name": "string",
  "is_customer": true,
  "is_supplier": true,
  "is_loan_party": true,
  "is_walk_in": true,
  "phone": "string",
  "cnic": "string",
  "address": "string",
  "credit_limit": "1250.00",
  "opening_balance": "1250.00",
  "opening_side": "debit",
  "opening_journal_id": 1,
  "is_active": true,
  "balances": {
    "receivable": "1250.00",
    "payable": "1250.00",
    "advance_received": "1250.00",
    "advance_paid": "1250.00",
    "loan_given": "string",
    "loan_taken": "string",
    "net": "string",
    "net_side": "debit"
  },
  "warnings": [
    {
      "code": "string",
      "message": "string",
      "line": 1
    }
  ]
}
```

### GET /api/v1/partner-transactions
List partner transactions

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| page | query | integer | no | default: 1 |
| page_size | query | integer | no | default: 25 |
| search | query | string or null | no | Searches number and remarks |
| sort | query | string or null | no | date, number, amount, created_at; `-` = desc |
| partner_id | query | integer or null | no |  |
| type | query | string or null | no | enum: "capital_introduced", "drawing" |
| status | query | string or null | no | enum: "posted", "cancelled" |
| from | query | string (date) or null | no |  |
| to | query | string (date) or null | no |  |

**Response 200** (application/json)

| field | type | required | notes |
|---|---|---|---|
| items | array of object | yes |  |
| items[].version | integer | yes |  |
| items[].created_at | string (date-time) | yes |  |
| items[].created_by | object or null | no |  |
| items[].created_by.id | integer | yes |  |
| items[].created_by.full_name | string | yes |  |
| items[].updated_at | string (date-time) or null | no |  |
| items[].id | integer | yes |  |
| items[].number | string | yes |  |
| items[].date | string (date) | yes |  |
| items[].partner_id | integer | yes |  |
| items[].partner | object | yes |  |
| items[].partner.id | integer | yes |  |
| items[].partner.name | string | yes |  |
| items[].type | string | yes | enum: "capital_introduced", "drawing" |
| items[].amount | string | yes |  |
| items[].cash_account_id | integer | yes |  |
| items[].cash_account | object | yes | Small embedded object next to an `_id` field. |
| items[].cash_account.id | integer | yes |  |
| items[].cash_account.code | string | yes |  |
| items[].cash_account.name | string | yes |  |
| items[].remarks | string or null | yes |  |
| items[].status | string | yes | enum: "posted", "cancelled" |
| items[].cancel_reason | string or null | yes |  |
| items[].journal_id | integer or null | yes |  |
| items[].reversal_journal_id | integer or null | yes |  |
| total | integer | yes |  |
| page | integer | yes |  |
| page_size | integer | yes |  |

Example (generated placeholder, trust the table):
```json
{
  "items": [
    {
      "version": 1,
      "created_at": "2026-12-11T10:00:00",
      "created_by": {
        "id": 1,
        "full_name": "string"
      },
      "updated_at": "2026-12-11T10:00:00",
      "id": 1,
      "number": "string",
      "date": "2026-12-11",
      "partner_id": 1,
      "partner": {
        "id": 1,
        "name": "string"
      },
      "type": "capital_introduced",
      "amount": "1250.00",
      "cash_account_id": 1,
      "cash_account": {
        "id": 1,
        "code": "string",
        "name": "string"
      },
      "remarks": "string",
      "status": "posted",
      "cancel_reason": "string",
      "journal_id": 1,
      "reversal_journal_id": 1
    }
  ],
  "total": 1,
  "page": 1,
  "page_size": 1
}
```

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

### POST /api/v1/partner-transactions
Record capital introduced or drawings (posts to the ledger)

**Request body** (application/json, required)

| field | type | required | notes |
|---|---|---|---|
| date | string (date) | yes |  |
| partner_id | integer | yes | Record id |
| type | string | yes | enum: "capital_introduced", "drawing"; capital_introduced: Dr Cash, Cr Capital. drawing: Dr Drawings, Cr Cash |
| amount | string | yes | pattern: ^-?\d{1,12}(\.\d{1,2})?$; Money as a string with up to 2 decimals, e.g. "1250.00" |
| cash_account_id | integer | yes | An active ledger under Cash & Bank (1000) |
| remarks | string or null | no |  |

Example from API:
```json
{
  "amount": "500000.00",
  "cash_account_id": 2,
  "date": "2026-11-05",
  "partner_id": 1,
  "remarks": "Additional capital",
  "type": "capital_introduced"
}
```

**Response 201** (application/json)

| field | type | required | notes |
|---|---|---|---|
| version | integer | yes |  |
| created_at | string (date-time) | yes |  |
| created_by | object or null | no |  |
| created_by.id | integer | yes |  |
| created_by.full_name | string | yes |  |
| updated_at | string (date-time) or null | no |  |
| id | integer | yes |  |
| number | string | yes |  |
| date | string (date) | yes |  |
| partner_id | integer | yes |  |
| partner | object | yes |  |
| partner.id | integer | yes |  |
| partner.name | string | yes |  |
| type | string | yes | enum: "capital_introduced", "drawing" |
| amount | string | yes |  |
| cash_account_id | integer | yes |  |
| cash_account | object | yes | Small embedded object next to an `_id` field. |
| cash_account.id | integer | yes |  |
| cash_account.code | string | yes |  |
| cash_account.name | string | yes |  |
| remarks | string or null | yes |  |
| status | string | yes | enum: "posted", "cancelled" |
| cancel_reason | string or null | yes |  |
| journal_id | integer or null | yes |  |
| reversal_journal_id | integer or null | yes |  |

Example (generated placeholder, trust the table):
```json
{
  "version": 1,
  "created_at": "2026-12-11T10:00:00",
  "created_by": {
    "id": 1,
    "full_name": "string"
  },
  "updated_at": "2026-12-11T10:00:00",
  "id": 1,
  "number": "string",
  "date": "2026-12-11",
  "partner_id": 1,
  "partner": {
    "id": 1,
    "name": "string"
  },
  "type": "capital_introduced",
  "amount": "1250.00",
  "cash_account_id": 1,
  "cash_account": {
    "id": 1,
    "code": "string",
    "name": "string"
  },
  "remarks": "string",
  "status": "posted",
  "cancel_reason": "string",
  "journal_id": 1,
  "reversal_journal_id": 1
}
```

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

### GET /api/v1/partner-transactions/{tx_id}
Get partner transaction

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| tx_id | path | integer | yes |  |

**Response 200** (application/json)

| field | type | required | notes |
|---|---|---|---|
| version | integer | yes |  |
| created_at | string (date-time) | yes |  |
| created_by | object or null | no |  |
| created_by.id | integer | yes |  |
| created_by.full_name | string | yes |  |
| updated_at | string (date-time) or null | no |  |
| id | integer | yes |  |
| number | string | yes |  |
| date | string (date) | yes |  |
| partner_id | integer | yes |  |
| partner | object | yes |  |
| partner.id | integer | yes |  |
| partner.name | string | yes |  |
| type | string | yes | enum: "capital_introduced", "drawing" |
| amount | string | yes |  |
| cash_account_id | integer | yes |  |
| cash_account | object | yes | Small embedded object next to an `_id` field. |
| cash_account.id | integer | yes |  |
| cash_account.code | string | yes |  |
| cash_account.name | string | yes |  |
| remarks | string or null | yes |  |
| status | string | yes | enum: "posted", "cancelled" |
| cancel_reason | string or null | yes |  |
| journal_id | integer or null | yes |  |
| reversal_journal_id | integer or null | yes |  |

Example (generated placeholder, trust the table):
```json
{
  "version": 1,
  "created_at": "2026-12-11T10:00:00",
  "created_by": {
    "id": 1,
    "full_name": "string"
  },
  "updated_at": "2026-12-11T10:00:00",
  "id": 1,
  "number": "string",
  "date": "2026-12-11",
  "partner_id": 1,
  "partner": {
    "id": 1,
    "name": "string"
  },
  "type": "capital_introduced",
  "amount": "1250.00",
  "cash_account_id": 1,
  "cash_account": {
    "id": 1,
    "code": "string",
    "name": "string"
  },
  "remarks": "string",
  "status": "posted",
  "cancel_reason": "string",
  "journal_id": 1,
  "reversal_journal_id": 1
}
```

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

### POST /api/v1/partner-transactions/{tx_id}/cancel
Cancel (posts a reversal journal)

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| tx_id | path | integer | yes |  |

**Request body** (application/json, required)

| field | type | required | notes |
|---|---|---|---|
| reason | string | yes |  |
| date | string (date) or null | no | Reversal date; default today |

Example from API:
```json
{
  "reason": "Entered twice"
}
```

**Response 200** (application/json)

| field | type | required | notes |
|---|---|---|---|
| version | integer | yes |  |
| created_at | string (date-time) | yes |  |
| created_by | object or null | no |  |
| created_by.id | integer | yes |  |
| created_by.full_name | string | yes |  |
| updated_at | string (date-time) or null | no |  |
| id | integer | yes |  |
| number | string | yes |  |
| date | string (date) | yes |  |
| partner_id | integer | yes |  |
| partner | object | yes |  |
| partner.id | integer | yes |  |
| partner.name | string | yes |  |
| type | string | yes | enum: "capital_introduced", "drawing" |
| amount | string | yes |  |
| cash_account_id | integer | yes |  |
| cash_account | object | yes | Small embedded object next to an `_id` field. |
| cash_account.id | integer | yes |  |
| cash_account.code | string | yes |  |
| cash_account.name | string | yes |  |
| remarks | string or null | yes |  |
| status | string | yes | enum: "posted", "cancelled" |
| cancel_reason | string or null | yes |  |
| journal_id | integer or null | yes |  |
| reversal_journal_id | integer or null | yes |  |

Example (generated placeholder, trust the table):
```json
{
  "version": 1,
  "created_at": "2026-12-11T10:00:00",
  "created_by": {
    "id": 1,
    "full_name": "string"
  },
  "updated_at": "2026-12-11T10:00:00",
  "id": 1,
  "number": "string",
  "date": "2026-12-11",
  "partner_id": 1,
  "partner": {
    "id": 1,
    "name": "string"
  },
  "type": "capital_introduced",
  "amount": "1250.00",
  "cash_account_id": 1,
  "cash_account": {
    "id": 1,
    "code": "string",
    "name": "string"
  },
  "remarks": "string",
  "status": "posted",
  "cancel_reason": "string",
  "journal_id": 1,
  "reversal_journal_id": 1
}
```

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

### GET /api/v1/partners
List partners

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| page | query | integer | no | default: 1 |
| page_size | query | integer | no | default: 25 |
| search | query | string or null | no | Searches name and phone |
| is_active | query | boolean or null | no |  |

**Response 200** (application/json)

| field | type | required | notes |
|---|---|---|---|
| items | array of object | yes |  |
| items[].version | integer | yes |  |
| items[].created_at | string (date-time) | yes |  |
| items[].created_by | object or null | no |  |
| items[].created_by.id | integer | yes |  |
| items[].created_by.full_name | string | yes |  |
| items[].updated_at | string (date-time) or null | no |  |
| items[].id | integer | yes |  |
| items[].name | string | yes |  |
| items[].cnic | string or null | yes |  |
| items[].phone | string or null | yes |  |
| items[].address | string or null | yes |  |
| items[].share_percent | string | yes | Share in force today |
| items[].capital_account | object | yes | Small embedded object next to an `_id` field. |
| items[].capital_account.id | integer | yes |  |
| items[].capital_account.code | string | yes |  |
| items[].capital_account.name | string | yes |  |
| items[].drawings_account | object | yes | Small embedded object next to an `_id` field. |
| items[].drawings_account.id | integer | yes |  |
| items[].drawings_account.code | string | yes |  |
| items[].drawings_account.name | string | yes |  |
| items[].is_active | boolean | yes |  |
| total | integer | yes |  |
| page | integer | yes |  |
| page_size | integer | yes |  |

Example (generated placeholder, trust the table):
```json
{
  "items": [
    {
      "version": 1,
      "created_at": "2026-12-11T10:00:00",
      "created_by": {
        "id": 1,
        "full_name": "string"
      },
      "updated_at": "2026-12-11T10:00:00",
      "id": 1,
      "name": "string",
      "cnic": "string",
      "phone": "string",
      "address": "string",
      "share_percent": "string",
      "capital_account": {
        "id": 1,
        "code": "string",
        "name": "string"
      },
      "drawings_account": {
        "id": 1,
        "code": "string",
        "name": "string"
      },
      "is_active": true
    }
  ],
  "total": 1,
  "page": 1,
  "page_size": 1
}
```

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

### POST /api/v1/partners
Add partner (capital and drawings accounts are created)

**Request body** (application/json, required)

| field | type | required | notes |
|---|---|---|---|
| name | string | yes |  |
| cnic | string or null | no | pattern: ^\d{5}-\d{7}-\d$ |
| phone | string or null | no |  |
| address | string or null | no |  |
| share_percent | string | yes | pattern: ^\d{1,3}(\.\d{1,2})?$; Share from today. Total of active partners may not go above 100.00 |

Example from API:
```json
{
  "address": "Lahore",
  "cnic": "35202-1234567-1",
  "name": "Imran Aslam",
  "phone": "0300-2222222",
  "share_percent": "40.00"
}
```

**Response 201** (application/json)

| field | type | required | notes |
|---|---|---|---|
| version | integer | yes |  |
| created_at | string (date-time) | yes |  |
| created_by | object or null | no |  |
| created_by.id | integer | yes |  |
| created_by.full_name | string | yes |  |
| updated_at | string (date-time) or null | no |  |
| id | integer | yes |  |
| name | string | yes |  |
| cnic | string or null | yes |  |
| phone | string or null | yes |  |
| address | string or null | yes |  |
| share_percent | string | yes | Share in force today |
| capital_account | object | yes | Small embedded object next to an `_id` field. |
| capital_account.id | integer | yes |  |
| capital_account.code | string | yes |  |
| capital_account.name | string | yes |  |
| drawings_account | object | yes | Small embedded object next to an `_id` field. |
| drawings_account.id | integer | yes |  |
| drawings_account.code | string | yes |  |
| drawings_account.name | string | yes |  |
| is_active | boolean | yes |  |

Example (generated placeholder, trust the table):
```json
{
  "version": 1,
  "created_at": "2026-12-11T10:00:00",
  "created_by": {
    "id": 1,
    "full_name": "string"
  },
  "updated_at": "2026-12-11T10:00:00",
  "id": 1,
  "name": "string",
  "cnic": "string",
  "phone": "string",
  "address": "string",
  "share_percent": "string",
  "capital_account": {
    "id": 1,
    "code": "string",
    "name": "string"
  },
  "drawings_account": {
    "id": 1,
    "code": "string",
    "name": "string"
  },
  "is_active": true
}
```

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

### GET /api/v1/partners/{partner_id}
Get partner

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| partner_id | path | integer | yes |  |

**Response 200** (application/json)

| field | type | required | notes |
|---|---|---|---|
| version | integer | yes |  |
| created_at | string (date-time) | yes |  |
| created_by | object or null | no |  |
| created_by.id | integer | yes |  |
| created_by.full_name | string | yes |  |
| updated_at | string (date-time) or null | no |  |
| id | integer | yes |  |
| name | string | yes |  |
| cnic | string or null | yes |  |
| phone | string or null | yes |  |
| address | string or null | yes |  |
| share_percent | string | yes | Share in force today |
| capital_account | object | yes | Small embedded object next to an `_id` field. |
| capital_account.id | integer | yes |  |
| capital_account.code | string | yes |  |
| capital_account.name | string | yes |  |
| drawings_account | object | yes | Small embedded object next to an `_id` field. |
| drawings_account.id | integer | yes |  |
| drawings_account.code | string | yes |  |
| drawings_account.name | string | yes |  |
| is_active | boolean | yes |  |

Example (generated placeholder, trust the table):
```json
{
  "version": 1,
  "created_at": "2026-12-11T10:00:00",
  "created_by": {
    "id": 1,
    "full_name": "string"
  },
  "updated_at": "2026-12-11T10:00:00",
  "id": 1,
  "name": "string",
  "cnic": "string",
  "phone": "string",
  "address": "string",
  "share_percent": "string",
  "capital_account": {
    "id": 1,
    "code": "string",
    "name": "string"
  },
  "drawings_account": {
    "id": 1,
    "code": "string",
    "name": "string"
  },
  "is_active": true
}
```

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

### PUT /api/v1/partners/{partner_id}
Update partner

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| partner_id | path | integer | yes |  |

**Request body** (application/json, required)

| field | type | required | notes |
|---|---|---|---|
| name | string | yes |  |
| cnic | string or null | no | pattern: ^\d{5}-\d{7}-\d$ |
| phone | string or null | no |  |
| address | string or null | no |  |
| share_percent | string | yes | pattern: ^\d{1,3}(\.\d{1,2})?$; Share from today. Total of active partners may not go above 100.00 |
| version | integer | yes | The `version` you received; mismatch → 409 STALE_VERSION |

Example from API:
```json
{
  "address": "Lahore",
  "cnic": "35202-1234567-1",
  "name": "Imran Aslam",
  "phone": "0300-2222222",
  "share_percent": "40.00",
  "version": 1
}
```

**Response 200** (application/json)

| field | type | required | notes |
|---|---|---|---|
| version | integer | yes |  |
| created_at | string (date-time) | yes |  |
| created_by | object or null | no |  |
| created_by.id | integer | yes |  |
| created_by.full_name | string | yes |  |
| updated_at | string (date-time) or null | no |  |
| id | integer | yes |  |
| name | string | yes |  |
| cnic | string or null | yes |  |
| phone | string or null | yes |  |
| address | string or null | yes |  |
| share_percent | string | yes | Share in force today |
| capital_account | object | yes | Small embedded object next to an `_id` field. |
| capital_account.id | integer | yes |  |
| capital_account.code | string | yes |  |
| capital_account.name | string | yes |  |
| drawings_account | object | yes | Small embedded object next to an `_id` field. |
| drawings_account.id | integer | yes |  |
| drawings_account.code | string | yes |  |
| drawings_account.name | string | yes |  |
| is_active | boolean | yes |  |

Example (generated placeholder, trust the table):
```json
{
  "version": 1,
  "created_at": "2026-12-11T10:00:00",
  "created_by": {
    "id": 1,
    "full_name": "string"
  },
  "updated_at": "2026-12-11T10:00:00",
  "id": 1,
  "name": "string",
  "cnic": "string",
  "phone": "string",
  "address": "string",
  "share_percent": "string",
  "capital_account": {
    "id": 1,
    "code": "string",
    "name": "string"
  },
  "drawings_account": {
    "id": 1,
    "code": "string",
    "name": "string"
  },
  "is_active": true
}
```

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

### POST /api/v1/partners/{partner_id}/activate
Activate partner

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| partner_id | path | integer | yes |  |

**Response 200** (application/json)

| field | type | required | notes |
|---|---|---|---|
| version | integer | yes |  |
| created_at | string (date-time) | yes |  |
| created_by | object or null | no |  |
| created_by.id | integer | yes |  |
| created_by.full_name | string | yes |  |
| updated_at | string (date-time) or null | no |  |
| id | integer | yes |  |
| name | string | yes |  |
| cnic | string or null | yes |  |
| phone | string or null | yes |  |
| address | string or null | yes |  |
| share_percent | string | yes | Share in force today |
| capital_account | object | yes | Small embedded object next to an `_id` field. |
| capital_account.id | integer | yes |  |
| capital_account.code | string | yes |  |
| capital_account.name | string | yes |  |
| drawings_account | object | yes | Small embedded object next to an `_id` field. |
| drawings_account.id | integer | yes |  |
| drawings_account.code | string | yes |  |
| drawings_account.name | string | yes |  |
| is_active | boolean | yes |  |

Example (generated placeholder, trust the table):
```json
{
  "version": 1,
  "created_at": "2026-12-11T10:00:00",
  "created_by": {
    "id": 1,
    "full_name": "string"
  },
  "updated_at": "2026-12-11T10:00:00",
  "id": 1,
  "name": "string",
  "cnic": "string",
  "phone": "string",
  "address": "string",
  "share_percent": "string",
  "capital_account": {
    "id": 1,
    "code": "string",
    "name": "string"
  },
  "drawings_account": {
    "id": 1,
    "code": "string",
    "name": "string"
  },
  "is_active": true
}
```

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

### POST /api/v1/partners/{partner_id}/deactivate
Deactivate partner (share must be 0 first)

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| partner_id | path | integer | yes |  |

**Response 200** (application/json)

| field | type | required | notes |
|---|---|---|---|
| version | integer | yes |  |
| created_at | string (date-time) | yes |  |
| created_by | object or null | no |  |
| created_by.id | integer | yes |  |
| created_by.full_name | string | yes |  |
| updated_at | string (date-time) or null | no |  |
| id | integer | yes |  |
| name | string | yes |  |
| cnic | string or null | yes |  |
| phone | string or null | yes |  |
| address | string or null | yes |  |
| share_percent | string | yes | Share in force today |
| capital_account | object | yes | Small embedded object next to an `_id` field. |
| capital_account.id | integer | yes |  |
| capital_account.code | string | yes |  |
| capital_account.name | string | yes |  |
| drawings_account | object | yes | Small embedded object next to an `_id` field. |
| drawings_account.id | integer | yes |  |
| drawings_account.code | string | yes |  |
| drawings_account.name | string | yes |  |
| is_active | boolean | yes |  |

Example (generated placeholder, trust the table):
```json
{
  "version": 1,
  "created_at": "2026-12-11T10:00:00",
  "created_by": {
    "id": 1,
    "full_name": "string"
  },
  "updated_at": "2026-12-11T10:00:00",
  "id": 1,
  "name": "string",
  "cnic": "string",
  "phone": "string",
  "address": "string",
  "share_percent": "string",
  "capital_account": {
    "id": 1,
    "code": "string",
    "name": "string"
  },
  "drawings_account": {
    "id": 1,
    "code": "string",
    "name": "string"
  },
  "is_active": true
}
```

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

### GET /api/v1/partners/ratio-history
Sharing ratio history (newest first)

**Response 200** (application/json)

| field | type | required | notes |
|---|---|---|---|
| [].effective_date | string (date) | yes |  |
| [].shares | array of object | yes |  |
| [].shares[].partner_id | integer | yes |  |
| [].shares[].share_percent | string | yes |  |

Example (generated placeholder, trust the table):
```json
[
  {
    "effective_date": "2026-12-11",
    "shares": [
      {
        "partner_id": 1,
        "share_percent": "string"
      }
    ]
  }
]
```

### POST /api/v1/partners/ratios
Change sharing ratios from a date (must total 100%)

**Request body** (application/json, required)

| field | type | required | notes |
|---|---|---|---|
| effective_date | string (date) | yes |  |
| shares | array of object | yes | Must total 100.00. Active partners left out get 0 from this date |
| shares[].partner_id | integer | yes | Record id |
| shares[].share_percent | string | yes | pattern: ^\d{1,3}(\.\d{1,2})?$; Percentage as a string, e.g. "12.50" = 12.5% |

Example from API:
```json
{
  "effective_date": "2027-01-01",
  "shares": [
    {
      "partner_id": 1,
      "share_percent": "50.00"
    },
    {
      "partner_id": 2,
      "share_percent": "50.00"
    }
  ]
}
```

**Response 200** (application/json)

| field | type | required | notes |
|---|---|---|---|
| effective_date | string (date) | yes |  |
| shares | array of object | yes |  |
| shares[].partner_id | integer | yes |  |
| shares[].share_percent | string | yes |  |

Example (generated placeholder, trust the table):
```json
{
  "effective_date": "2026-12-11",
  "shares": [
    {
      "partner_id": 1,
      "share_percent": "string"
    }
  ]
}
```

**Other responses:** 422 (errors use {"error": {"code","message","fields"}})

