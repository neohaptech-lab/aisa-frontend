<!-- compact -->
# API contract: sale-returns

Axios baseURL already ends with /api/v1. If a path below starts with /api/v1, drop that prefix in code.
Money and quantity are strings. Dates are YYYY-MM-DD. Backend is a stub (X-AISA-Stub: true).

## Module: sale-returns

### GET /api/v1/sale-returns
List Sale return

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
      "id": 51,
      "number": "SRT-0051",
      "date": "2026-11-29",
      "customer_id": 1,
      "customer": {
        "id": 1,
        "code": "C0001",
        "name": "Ahmed Khan"
      },
      "sale_id": 1042,
      "sale_number": "SAL-1042",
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
          "unit_price": "78000.00",
          "discount_reversed": "3000.00",
          "net_amount": "75000.00",
          "unit_cost": "54500.00",
          "cost_amount": "54500.00",
          "is_damaged": false
        }
      ],
      "net_total": "75000.00",
      "settlement": {
        "type": "reduce_receivable"
      },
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

### POST /api/v1/sale-returns
Create Sale return

**Request body** (application/json, required)

[table #1]
| field | type | required | notes |
|---|---|---|---|
| date | string (date) | yes |  |
| customer_id | integer | yes | Record id |
| sale_id | integer or null | no | Null = standalone return |
| ref_no | string or null | no |  |
| lines | array of object | yes |  |
| lines[].item_id | integer | yes | Record id |
| lines[].sale_line_id | integer or null | no | When returning against a sale |
| lines[].quantity | string | yes | pattern: ^\d{1,10}(\.\d{1,2})?$; Quantity as a string with up to 2 decimals, e.g. "3.00" |
| lines[].is_damaged | boolean | no | default: false; Returned to stock then written off |
| settlement | object | yes |  |
| settlement.type | string | yes | enum: "cash_refund", "reduce_receivable", "to_advance" |
| settlement.cash_account_id | integer or null | no | Record id |
| remarks | string or null | no |  |

Example from API:
```json
{
  "customer_id": 1,
  "date": "2026-11-29",
  "lines": [
    {
      "is_damaged": false,
      "item_id": 17,
      "quantity": "1.00",
      "sale_line_id": 1
    }
  ],
  "sale_id": 1042,
  "settlement": {
    "type": "reduce_receivable"
  }
}
```

**Response 201** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "id": 51,
  "number": "SRT-0051",
  "date": "2026-11-29",
  "customer_id": 1,
  "customer": {
    "id": 1,
    "code": "C0001",
    "name": "Ahmed Khan"
  },
  "sale_id": 1042,
  "sale_number": "SAL-1042",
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
      "unit_price": "78000.00",
      "discount_reversed": "3000.00",
      "net_amount": "75000.00",
      "unit_cost": "54500.00",
      "cost_amount": "54500.00",
      "is_damaged": false
    }
  ],
  "net_total": "75000.00",
  "settlement": {
    "type": "reduce_receivable"
  },
  "status": "posted",
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

### GET /api/v1/sale-returns/{item_id}
Get Sale return

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| item_id | path | integer | yes |  |

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "id": 51,
  "number": "SRT-0051",
  "date": "2026-11-29",
  "customer_id": 1,
  "customer": {
    "id": 1,
    "code": "C0001",
    "name": "Ahmed Khan"
  },
  "sale_id": 1042,
  "sale_number": "SAL-1042",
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
      "unit_price": "78000.00",
      "discount_reversed": "3000.00",
      "net_amount": "75000.00",
      "unit_cost": "54500.00",
      "cost_amount": "54500.00",
      "is_damaged": false
    }
  ],
  "net_total": "75000.00",
  "settlement": {
    "type": "reduce_receivable"
  },
  "status": "posted",
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

### POST /api/v1/sale-returns/{item_id}/cancel
Cancel Sale return (reversal)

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
  "id": 51,
  "number": "SRT-0051",
  "date": "2026-11-29",
  "customer_id": 1,
  "customer": {
    "id": 1,
    "code": "C0001",
    "name": "Ahmed Khan"
  },
  "sale_id": 1042,
  "sale_number": "SAL-1042",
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
      "unit_price": "78000.00",
      "discount_reversed": "3000.00",
      "net_amount": "75000.00",
      "unit_cost": "54500.00",
      "cost_amount": "54500.00",
      "is_damaged": false
    }
  ],
  "net_total": "75000.00",
  "settlement": {
    "type": "reduce_receivable"
  },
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

