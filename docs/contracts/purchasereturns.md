<!-- compact -->
# API contract: purchase-returns

Axios baseURL already ends with /api/v1. If a path below starts with /api/v1, drop that prefix in code.
Money and quantity are strings. Dates are YYYY-MM-DD. Backend is a stub (X-AISA-Stub: true).

## Module: purchase-returns

### GET /api/v1/purchase-returns
List Purchase return

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| page | query | integer | no | default: 1 |
| page_size | query | integer | no | default: 25 |
| search | query | string or null | no | Searches number, ref_no |
| sort | query | string or null | no | Field name, `-` prefix for descending |

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "items": [
    {
      "id": 11,
      "number": "PRT-0011",
      "date": "2026-11-18",
      "supplier_id": 2,
      "supplier": {
        "id": 2,
        "code": "S0001",
        "name": "Chiniot Wood Works"
      },
      "purchase_id": 201,
      "purchase_number": "PUR-0201",
      "lines": [
        {
          "id": 1,
          "item_id": 17,
          "item": {
            "id": 17,
            "code": "DT017",
            "name": "Dining Table 6-Seater (Sheesham)"
          },
          "quantity": "1.00",
          "unit_price": "57000.00",
          "discount_reversed": "1698.60",
          "net_amount": "55301.40",
          "unit_cost": "56000.00"
        }
      ],
      "net_total": "55301.40",
      "settlement": {
        "type": "reduce_payable"
      },
      "remarks": "Wrong polish",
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

### POST /api/v1/purchase-returns
Create Purchase return

**Request body** (application/json, required)

[table #1]
| field | type | required | notes |
|---|---|---|---|
| date | string (date) | yes |  |
| supplier_id | integer | yes | Record id |
| purchase_id | integer or null | no | Null = standalone return |
| ref_no | string or null | no |  |
| lines | array of object | yes |  |
| lines[].item_id | integer | yes | Record id |
| lines[].purchase_line_id | integer or null | no | When returning against a purchase |
| lines[].quantity | string | yes | pattern: ^\d{1,10}(\.\d{1,2})?$; Quantity as a string with up to 2 decimals, e.g. "3.00" |
| settlement | object | yes |  |
| settlement.type | string | yes | enum: "cash_refund", "reduce_payable" |
| settlement.cash_account_id | integer or null | no | Record id |
| remarks | string or null | no |  |

Example from API:
```json
{
  "date": "2026-11-18",
  "lines": [
    {
      "item_id": 17,
      "purchase_line_id": 1,
      "quantity": "1.00"
    }
  ],
  "purchase_id": 201,
  "remarks": "Wrong polish",
  "settlement": {
    "type": "reduce_payable"
  },
  "supplier_id": 2
}
```

**Response 201** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "id": 11,
  "number": "PRT-0011",
  "date": "2026-11-18",
  "supplier_id": 2,
  "supplier": {
    "id": 2,
    "code": "S0001",
    "name": "Chiniot Wood Works"
  },
  "purchase_id": 201,
  "purchase_number": "PUR-0201",
  "lines": [
    {
      "id": 1,
      "item_id": 17,
      "item": {
        "id": 17,
        "code": "DT017",
        "name": "Dining Table 6-Seater (Sheesham)"
      },
      "quantity": "1.00",
      "unit_price": "57000.00",
      "discount_reversed": "1698.60",
      "net_amount": "55301.40",
      "unit_cost": "56000.00"
    }
  ],
  "net_total": "55301.40",
  "settlement": {
    "type": "reduce_payable"
  },
  "remarks": "Wrong polish",
  "status": "posted",
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

### GET /api/v1/purchase-returns/{item_id}
Get Purchase return

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| item_id | path | integer | yes |  |

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "id": 11,
  "number": "PRT-0011",
  "date": "2026-11-18",
  "supplier_id": 2,
  "supplier": {
    "id": 2,
    "code": "S0001",
    "name": "Chiniot Wood Works"
  },
  "purchase_id": 201,
  "purchase_number": "PUR-0201",
  "lines": [
    {
      "id": 1,
      "item_id": 17,
      "item": {
        "id": 17,
        "code": "DT017",
        "name": "Dining Table 6-Seater (Sheesham)"
      },
      "quantity": "1.00",
      "unit_price": "57000.00",
      "discount_reversed": "1698.60",
      "net_amount": "55301.40",
      "unit_cost": "56000.00"
    }
  ],
  "net_total": "55301.40",
  "settlement": {
    "type": "reduce_payable"
  },
  "remarks": "Wrong polish",
  "status": "posted",
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

### POST /api/v1/purchase-returns/{item_id}/cancel
Cancel Purchase return (reversal)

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
  "id": 11,
  "number": "PRT-0011",
  "date": "2026-11-18",
  "supplier_id": 2,
  "supplier": {
    "id": 2,
    "code": "S0001",
    "name": "Chiniot Wood Works"
  },
  "purchase_id": 201,
  "purchase_number": "PUR-0201",
  "lines": [
    {
      "id": 1,
      "item_id": 17,
      "item": {
        "id": 17,
        "code": "DT017",
        "name": "Dining Table 6-Seater (Sheesham)"
      },
      "quantity": "1.00",
      "unit_price": "57000.00",
      "discount_reversed": "1698.60",
      "net_amount": "55301.40",
      "unit_cost": "56000.00"
    }
  ],
  "net_total": "55301.40",
  "settlement": {
    "type": "reduce_payable"
  },
  "remarks": "Wrong polish",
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

