<!-- compact -->
# API contract: sales

Axios baseURL already ends with /api/v1. If a path below starts with /api/v1, drop that prefix in code.
Money and quantity are strings. Dates are YYYY-MM-DD. Backend is a stub (X-AISA-Stub: true).

## Module: sales

### GET /api/v1/sales
List Sale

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
      "id": 1042,
      "number": "SAL-1042",
      "ref_no": "B-511",
      "date": "2026-11-28",
      "customer_id": 1,
      "customer": {
        "id": 1,
        "code": "C0001",
        "name": "Ahmed Khan"
      },
      "salesperson_id": 1,
      "salesperson": {
        "id": 1,
        "name": "Bilal (Agent)"
      },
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
          "line_amount": "78000.00",
          "discount_type": "amount",
          "discount_value": "3000.00",
          "discount_amount": "3000.00",
          "bill_discount_share": "0.00",
          "net_amount": "75000.00",
          "unit_cost": "54500.00",
          "cost_amount": "54500.00",
          "gross_profit": "20500.00",
          "below_cost": false
        }
      ],
      "gross_total": "78000.00",
      "line_discount_total": "3000.00",
      "bill_discount_value": "0.00",
      "bill_discount_amount": "0.00",
      "net_total": "75000.00",
      "cost_total": "54500.00",
      "gross_profit": "20500.00",
      "settlements": [
        {
          "type": "cash",
          "amount": "30000.00",
          "cash_account_id": 3
        },
        {
          "type": "advance",
          "amount": "5000.00"
        },
        {
          "type": "party_payable",
          "amount": "10000.00"
        },
        {
          "type": "credit",
          "amount": "30000.00"
        }
      ],
      "paid_amount": "45000.00",
      "balance_due": "30000.00",
      "commission_amount": "1500.00",
      "status": "posted",
      "warnings": [],
      "journal_id": 31,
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

### POST /api/v1/sales
Create Sale

**Request body** (application/json, required)

[table #1]
| field | type | required | notes |
|---|---|---|---|
| date | string (date) | yes |  |
| customer_id | integer or null | no | Null = Walk-in Customer (cash only) |
| salesperson_id | integer or null | no | Record id |
| ref_no | string or null | no | Paper bill no. (optional) |
| lines | array of object | yes |  |
| lines[].item_id | integer | yes | Record id |
| lines[].quantity | string | yes | pattern: ^\d{1,10}(\.\d{1,2})?$; Quantity as a string with up to 2 decimals, e.g. "3.00" |
| lines[].unit_price | string or null | no | pattern: ^-?\d{1,12}(\.\d{1,2})?$; Send this OR line_amount |
| lines[].line_amount | string or null | no | pattern: ^-?\d{1,12}(\.\d{1,2})?$; Send this OR unit_price |
| lines[].discount_type | string or null | no | enum: "percent", "amount" |
| lines[].discount_value | string | no | pattern: ^-?\d{1,12}(\.\d{1,2})?$; default: "0.00"; Money as a string with up to 2 decimals, e.g. "1250.00" |
| bill_discount_type | string or null | no | enum: "percent", "amount" |
| bill_discount_value | string | no | pattern: ^-?\d{1,12}(\.\d{1,2})?$; default: "0.00"; Money as a string with up to 2 decimals, e.g. "1250.00" |
| settlements | array of object | yes | Any combination; must add up to the net total |
| settlements[].type | string | yes | enum: "cash", "credit", "advance", "party_payable" |
| settlements[].amount | string | yes | pattern: ^-?\d{1,12}(\.\d{1,2})?$; Money as a string with up to 2 decimals, e.g. "1250.00" |
| settlements[].cash_account_id | integer or null | no | Required when type = cash |
| remarks | string or null | no |  |
| confirm_warnings | boolean | no | default: false; True = save despite warnings (below cost, credit limit) |

Example from API:
```json
{
  "bill_discount_value": "0.00",
  "confirm_warnings": false,
  "customer_id": 1,
  "date": "2026-11-28",
  "lines": [
    {
      "discount_type": "amount",
      "discount_value": "3000.00",
      "item_id": 17,
      "quantity": "1.00",
      "unit_price": "78000.00"
    }
  ],
  "ref_no": "B-511",
  "salesperson_id": 1,
  "settlements": [
    {
      "amount": "30000.00",
      "cash_account_id": 1,
      "type": "cash"
    },
    {
      "amount": "5000.00",
      "type": "advance"
    },
    {
      "amount": "10000.00",
      "type": "party_payable"
    },
    {
      "amount": "30000.00",
      "type": "credit"
    }
  ]
}
```

**Response 201** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "id": 1042,
  "number": "SAL-1042",
  "ref_no": "B-511",
  "date": "2026-11-28",
  "customer_id": 1,
  "customer": {
    "id": 1,
    "code": "C0001",
    "name": "Ahmed Khan"
  },
  "salesperson_id": 1,
  "salesperson": {
    "id": 1,
    "name": "Bilal (Agent)"
  },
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
      "line_amount": "78000.00",
      "discount_type": "amount",
      "discount_value": "3000.00",
      "discount_amount": "3000.00",
      "bill_discount_share": "0.00",
      "net_amount": "75000.00",
      "unit_cost": "54500.00",
      "cost_amount": "54500.00",
      "gross_profit": "20500.00",
      "below_cost": false
    }
  ],
  "gross_total": "78000.00",
  "line_discount_total": "3000.00",
  "bill_discount_value": "0.00",
  "bill_discount_amount": "0.00",
  "net_total": "75000.00",
  "cost_total": "54500.00",
  "gross_profit": "20500.00",
  "settlements": [
    {
      "type": "cash",
      "amount": "30000.00",
      "cash_account_id": 3
    },
    {
      "type": "advance",
      "amount": "5000.00"
    },
    {
      "type": "party_payable",
      "amount": "10000.00"
    },
    {
      "type": "credit",
      "amount": "30000.00"
    }
  ],
  "paid_amount": "45000.00",
  "balance_due": "30000.00",
  "commission_amount": "1500.00",
  "status": "posted",
  "warnings": [],
  "journal_id": 31,
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

### GET /api/v1/sales/{item_id}
Get Sale

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| item_id | path | integer | yes |  |

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "id": 1042,
  "number": "SAL-1042",
  "ref_no": "B-511",
  "date": "2026-11-28",
  "customer_id": 1,
  "customer": {
    "id": 1,
    "code": "C0001",
    "name": "Ahmed Khan"
  },
  "salesperson_id": 1,
  "salesperson": {
    "id": 1,
    "name": "Bilal (Agent)"
  },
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
      "line_amount": "78000.00",
      "discount_type": "amount",
      "discount_value": "3000.00",
      "discount_amount": "3000.00",
      "bill_discount_share": "0.00",
      "net_amount": "75000.00",
      "unit_cost": "54500.00",
      "cost_amount": "54500.00",
      "gross_profit": "20500.00",
      "below_cost": false
    }
  ],
  "gross_total": "78000.00",
  "line_discount_total": "3000.00",
  "bill_discount_value": "0.00",
  "bill_discount_amount": "0.00",
  "net_total": "75000.00",
  "cost_total": "54500.00",
  "gross_profit": "20500.00",
  "settlements": [
    {
      "type": "cash",
      "amount": "30000.00",
      "cash_account_id": 3
    },
    {
      "type": "advance",
      "amount": "5000.00"
    },
    {
      "type": "party_payable",
      "amount": "10000.00"
    },
    {
      "type": "credit",
      "amount": "30000.00"
    }
  ],
  "paid_amount": "45000.00",
  "balance_due": "30000.00",
  "commission_amount": "1500.00",
  "status": "posted",
  "warnings": [],
  "journal_id": 31,
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

### PUT /api/v1/sales/{item_id}
Update Sale

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| item_id | path | integer | yes |  |

**Request body** (application/json, required)

[table #2]
| field | type | required | notes |
|---|---|---|---|
| date | string (date) | yes |  |
| customer_id | integer or null | no | Null = Walk-in Customer (cash only) |
| salesperson_id | integer or null | no | Record id |
| ref_no | string or null | no | Paper bill no. (optional) |
| lines | array of object | yes |  |
| lines[].item_id | integer | yes | Record id |
| lines[].quantity | string | yes | pattern: ^\d{1,10}(\.\d{1,2})?$; Quantity as a string with up to 2 decimals, e.g. "3.00" |
| lines[].unit_price | string or null | no | pattern: ^-?\d{1,12}(\.\d{1,2})?$; Send this OR line_amount |
| lines[].line_amount | string or null | no | pattern: ^-?\d{1,12}(\.\d{1,2})?$; Send this OR unit_price |
| lines[].discount_type | string or null | no | enum: "percent", "amount" |
| lines[].discount_value | string | no | pattern: ^-?\d{1,12}(\.\d{1,2})?$; default: "0.00"; Money as a string with up to 2 decimals, e.g. "1250.00" |
| bill_discount_type | string or null | no | enum: "percent", "amount" |
| bill_discount_value | string | no | pattern: ^-?\d{1,12}(\.\d{1,2})?$; default: "0.00"; Money as a string with up to 2 decimals, e.g. "1250.00" |
| settlements | array of object | yes | Any combination; must add up to the net total |
| settlements[].type | string | yes | enum: "cash", "credit", "advance", "party_payable" |
| settlements[].amount | string | yes | pattern: ^-?\d{1,12}(\.\d{1,2})?$; Money as a string with up to 2 decimals, e.g. "1250.00" |
| settlements[].cash_account_id | integer or null | no | Required when type = cash |
| remarks | string or null | no |  |
| confirm_warnings | boolean | no | default: false; True = save despite warnings (below cost, credit limit) |
| version | integer | yes | The `version` you received; mismatch → 409 STALE_VERSION |

Example from API:
```json
{
  "bill_discount_value": "0.00",
  "confirm_warnings": false,
  "customer_id": 1,
  "date": "2026-11-28",
  "lines": [
    {
      "discount_type": "amount",
      "discount_value": "3000.00",
      "item_id": 17,
      "quantity": "1.00",
      "unit_price": "78000.00"
    }
  ],
  "ref_no": "B-511",
  "salesperson_id": 1,
  "settlements": [
    {
      "amount": "30000.00",
      "cash_account_id": 1,
      "type": "cash"
    },
    {
      "amount": "5000.00",
      "type": "advance"
    },
    {
      "amount": "10000.00",
      "type": "party_payable"
    },
    {
      "amount": "30000.00",
      "type": "credit"
    }
  ]
}
```

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "id": 1042,
  "number": "SAL-1042",
  "ref_no": "B-511",
  "date": "2026-11-28",
  "customer_id": 1,
  "customer": {
    "id": 1,
    "code": "C0001",
    "name": "Ahmed Khan"
  },
  "salesperson_id": 1,
  "salesperson": {
    "id": 1,
    "name": "Bilal (Agent)"
  },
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
      "line_amount": "78000.00",
      "discount_type": "amount",
      "discount_value": "3000.00",
      "discount_amount": "3000.00",
      "bill_discount_share": "0.00",
      "net_amount": "75000.00",
      "unit_cost": "54500.00",
      "cost_amount": "54500.00",
      "gross_profit": "20500.00",
      "below_cost": false
    }
  ],
  "gross_total": "78000.00",
  "line_discount_total": "3000.00",
  "bill_discount_value": "0.00",
  "bill_discount_amount": "0.00",
  "net_total": "75000.00",
  "cost_total": "54500.00",
  "gross_profit": "20500.00",
  "settlements": [
    {
      "type": "cash",
      "amount": "30000.00",
      "cash_account_id": 3
    },
    {
      "type": "advance",
      "amount": "5000.00"
    },
    {
      "type": "party_payable",
      "amount": "10000.00"
    },
    {
      "type": "credit",
      "amount": "30000.00"
    }
  ],
  "paid_amount": "45000.00",
  "balance_due": "30000.00",
  "commission_amount": "1500.00",
  "status": "posted",
  "warnings": [],
  "journal_id": 31,
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

### POST /api/v1/sales/{item_id}/cancel
Cancel Sale (reversal)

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
  "id": 1042,
  "number": "SAL-1042",
  "ref_no": "B-511",
  "date": "2026-11-28",
  "customer_id": 1,
  "customer": {
    "id": 1,
    "code": "C0001",
    "name": "Ahmed Khan"
  },
  "salesperson_id": 1,
  "salesperson": {
    "id": 1,
    "name": "Bilal (Agent)"
  },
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
      "line_amount": "78000.00",
      "discount_type": "amount",
      "discount_value": "3000.00",
      "discount_amount": "3000.00",
      "bill_discount_share": "0.00",
      "net_amount": "75000.00",
      "unit_cost": "54500.00",
      "cost_amount": "54500.00",
      "gross_profit": "20500.00",
      "below_cost": false
    }
  ],
  "gross_total": "78000.00",
  "line_discount_total": "3000.00",
  "bill_discount_value": "0.00",
  "bill_discount_amount": "0.00",
  "net_total": "75000.00",
  "cost_total": "54500.00",
  "gross_profit": "20500.00",
  "settlements": [
    {
      "type": "cash",
      "amount": "30000.00",
      "cash_account_id": 3
    },
    {
      "type": "advance",
      "amount": "5000.00"
    },
    {
      "type": "party_payable",
      "amount": "10000.00"
    },
    {
      "type": "credit",
      "amount": "30000.00"
    }
  ],
  "paid_amount": "45000.00",
  "balance_due": "30000.00",
  "commission_amount": "1500.00",
  "status": "cancelled",
  "cancel_reason": "Entered by mistake",
  "warnings": [],
  "journal_id": 31,
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

### GET /api/v1/sales/{sale_id}/print
Sale summary print data

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| sale_id | path | integer | yes |  |

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "company": {
    "name": "Al-Noor Furniture Showroom",
    "address": "Main Boulevard, Lahore",
    "phones": [
      "042-35000000",
      "0300-0000000"
    ]
  },
  "sale": {
    "number": "SAL-1042",
    "ref_no": "B-511",
    "date": "2026-11-28",
    "customer": "Ahmed Khan"
  },
  "lines": [
    {
      "code": "DT017",
      "name": "Dining Table 6-Seater (Sheesham)",
      "quantity": "1.00",
      "unit_price": "78000.00",
      "discount": "3000.00",
      "amount": "75000.00"
    }
  ],
  "gross_total": "78000.00",
  "discount_total": "3000.00",
  "net_total": "75000.00",
  "paid_amount": "45000.00",
  "balance_due": "30000.00",
  "customer_balance_after": "45000.00"
}
```

### GET /api/v1/sales/{sale_id}/returnable
Quantities still returnable

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| sale_id | path | integer | yes |  |

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "sale_id": 1042,
  "lines": [
    {
      "sale_line_id": 1,
      "item_id": 17,
      "sold_quantity": "1.00",
      "returned_quantity": "0.00",
      "returnable_quantity": "1.00",
      "unit_price": "78000.00",
      "net_unit_price": "75000.00",
      "unit_cost": "54500.00"
    }
  ]
}
```

### POST /api/v1/sales/calculate
Totals, discounts, stock and limit checks (nothing saved)

**Request body** (application/json, required)

(same fields as table #1)

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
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
      "line_amount": "78000.00",
      "discount_type": "amount",
      "discount_value": "3000.00",
      "discount_amount": "3000.00",
      "bill_discount_share": "0.00",
      "net_amount": "75000.00",
      "unit_cost": "54500.00",
      "cost_amount": "54500.00",
      "gross_profit": "20500.00",
      "below_cost": false
    }
  ],
  "gross_total": "78000.00",
  "line_discount_total": "3000.00",
  "bill_discount_amount": "0.00",
  "net_total": "75000.00",
  "settlement_total": "75000.00",
  "settlement_difference": "0.00",
  "warnings": [
    {
      "code": "CREDIT_LIMIT_NEAR",
      "message": "Customer will be at 75% of credit limit"
    }
  ],
  "blocks": []
}
```

