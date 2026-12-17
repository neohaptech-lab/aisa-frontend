<!-- compact -->
# API contract: stock

Axios baseURL already ends with /api/v1. If a path below starts with /api/v1, drop that prefix in code.
Money and quantity are strings. Dates are YYYY-MM-DD. Backend is a stub (X-AISA-Stub: true).

## Module: stock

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

