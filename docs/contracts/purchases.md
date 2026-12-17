<!-- compact -->
# API contract: purchases

Axios baseURL already ends with /api/v1. If a path below starts with /api/v1, drop that prefix in code.
Money and quantity are strings. Dates are YYYY-MM-DD. Backend is a stub (X-AISA-Stub: true).

## Module: purchases

### GET /api/v1/purchases
List Purchase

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
      "id": 201,
      "number": "PUR-0201",
      "ref_no": "CWW-7781",
      "date": "2026-11-10",
      "supplier_id": 2,
      "supplier": {
        "id": 2,
        "code": "S0001",
        "name": "Chiniot Wood Works"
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
          "quantity": "3.00",
          "unit_price": "57000.00",
          "line_amount": "171000.00",
          "discount_type": "percent",
          "discount_value": "2.00",
          "discount_amount": "3420.00",
          "bill_discount_share": "1675.80",
          "direct_cost_share": "2095.80",
          "net_amount": "168000.00",
          "unit_cost": "56000.00"
        }
      ],
      "gross_total": "171000.00",
      "line_discount_total": "3420.00",
      "bill_discount_type": "amount",
      "bill_discount_value": "1675.80",
      "bill_discount_amount": "1675.80",
      "direct_costs": [
        {
          "account_id": 41,
          "account": {
            "id": 41,
            "code": "5002",
            "name": "Freight / Carriage Inward"
          },
          "amount": "2095.80",
          "paid_from_cash_account_id": 3
        }
      ],
      "direct_cost_total": "2095.80",
      "net_total": "165904.20",
      "settlements": [
        {
          "type": "cash",
          "amount": "65904.20",
          "cash_account_id": 3
        },
        {
          "type": "credit",
          "amount": "100000.00"
        }
      ],
      "paid_amount": "65904.20",
      "balance_due": "100000.00",
      "status": "posted",
      "journal_id": 12,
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

### POST /api/v1/purchases
Create Purchase

**Request body** (application/json, required)

[table #1]
| field | type | required | notes |
|---|---|---|---|
| date | string (date) | yes |  |
| supplier_id | integer | yes | Record id |
| ref_no | string or null | no | Paper bill no. (optional) |
| lines | array of object | yes |  |
| lines[].item_id | integer | yes | Record id |
| lines[].quantity | string | yes | pattern: ^\d{1,10}(\.\d{1,2})?$; Quantity as a string with up to 2 decimals, e.g. "3.00" |
| lines[].unit_price | string | yes | pattern: ^-?\d{1,12}(\.\d{1,2})?$; Money as a string with up to 2 decimals, e.g. "1250.00" |
| lines[].discount_type | string or null | no | enum: "percent", "amount" |
| lines[].discount_value | string | no | pattern: ^-?\d{1,12}(\.\d{1,2})?$; default: "0.00"; Money as a string with up to 2 decimals, e.g. "1250.00" |
| bill_discount_type | string or null | no | enum: "percent", "amount" |
| bill_discount_value | string | no | pattern: ^-?\d{1,12}(\.\d{1,2})?$; default: "0.00"; Money as a string with up to 2 decimals, e.g. "1250.00" |
| direct_costs | array of object | no | default: [] |
| direct_costs[].account_id | integer | yes | A direct expense account, e.g. Freight Inward |
| direct_costs[].amount | string | yes | pattern: ^-?\d{1,12}(\.\d{1,2})?$; Money as a string with up to 2 decimals, e.g. "1250.00" |
| direct_costs[].paid_from_cash_account_id | integer or null | no | Null = payable |
| settlements | array of object | yes | Must add up to the net total |
| settlements[].type | string | yes | enum: "cash", "credit", "party_receivable" |
| settlements[].amount | string | yes | pattern: ^-?\d{1,12}(\.\d{1,2})?$; Money as a string with up to 2 decimals, e.g. "1250.00" |
| settlements[].cash_account_id | integer or null | no | Required when type = cash |
| remarks | string or null | no |  |

Example from API:
```json
{
  "bill_discount_type": "amount",
  "bill_discount_value": "1675.80",
  "date": "2026-11-10",
  "direct_costs": [
    {
      "account_id": 41,
      "amount": "2095.80",
      "paid_from_cash_account_id": 1
    }
  ],
  "lines": [
    {
      "discount_type": "percent",
      "discount_value": "2.00",
      "item_id": 17,
      "quantity": "3.00",
      "unit_price": "57000.00"
    }
  ],
  "ref_no": "CWW-7781",
  "settlements": [
    {
      "amount": "65904.20",
      "cash_account_id": 1,
      "type": "cash"
    },
    {
      "amount": "100000.00",
      "type": "credit"
    }
  ],
  "supplier_id": 2
}
```

**Response 201** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "id": 201,
  "number": "PUR-0201",
  "ref_no": "CWW-7781",
  "date": "2026-11-10",
  "supplier_id": 2,
  "supplier": {
    "id": 2,
    "code": "S0001",
    "name": "Chiniot Wood Works"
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
      "quantity": "3.00",
      "unit_price": "57000.00",
      "line_amount": "171000.00",
      "discount_type": "percent",
      "discount_value": "2.00",
      "discount_amount": "3420.00",
      "bill_discount_share": "1675.80",
      "direct_cost_share": "2095.80",
      "net_amount": "168000.00",
      "unit_cost": "56000.00"
    }
  ],
  "gross_total": "171000.00",
  "line_discount_total": "3420.00",
  "bill_discount_type": "amount",
  "bill_discount_value": "1675.80",
  "bill_discount_amount": "1675.80",
  "direct_costs": [
    {
      "account_id": 41,
      "account": {
        "id": 41,
        "code": "5002",
        "name": "Freight / Carriage Inward"
      },
      "amount": "2095.80",
      "paid_from_cash_account_id": 3
    }
  ],
  "direct_cost_total": "2095.80",
  "net_total": "165904.20",
  "settlements": [
    {
      "type": "cash",
      "amount": "65904.20",
      "cash_account_id": 3
    },
    {
      "type": "credit",
      "amount": "100000.00"
    }
  ],
  "paid_amount": "65904.20",
  "balance_due": "100000.00",
  "status": "posted",
  "journal_id": 12,
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

### GET /api/v1/purchases/{item_id}
Get Purchase

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| item_id | path | integer | yes |  |

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "id": 201,
  "number": "PUR-0201",
  "ref_no": "CWW-7781",
  "date": "2026-11-10",
  "supplier_id": 2,
  "supplier": {
    "id": 2,
    "code": "S0001",
    "name": "Chiniot Wood Works"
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
      "quantity": "3.00",
      "unit_price": "57000.00",
      "line_amount": "171000.00",
      "discount_type": "percent",
      "discount_value": "2.00",
      "discount_amount": "3420.00",
      "bill_discount_share": "1675.80",
      "direct_cost_share": "2095.80",
      "net_amount": "168000.00",
      "unit_cost": "56000.00"
    }
  ],
  "gross_total": "171000.00",
  "line_discount_total": "3420.00",
  "bill_discount_type": "amount",
  "bill_discount_value": "1675.80",
  "bill_discount_amount": "1675.80",
  "direct_costs": [
    {
      "account_id": 41,
      "account": {
        "id": 41,
        "code": "5002",
        "name": "Freight / Carriage Inward"
      },
      "amount": "2095.80",
      "paid_from_cash_account_id": 3
    }
  ],
  "direct_cost_total": "2095.80",
  "net_total": "165904.20",
  "settlements": [
    {
      "type": "cash",
      "amount": "65904.20",
      "cash_account_id": 3
    },
    {
      "type": "credit",
      "amount": "100000.00"
    }
  ],
  "paid_amount": "65904.20",
  "balance_due": "100000.00",
  "status": "posted",
  "journal_id": 12,
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

### PUT /api/v1/purchases/{item_id}
Update Purchase

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| item_id | path | integer | yes |  |

**Request body** (application/json, required)

[table #2]
| field | type | required | notes |
|---|---|---|---|
| date | string (date) | yes |  |
| supplier_id | integer | yes | Record id |
| ref_no | string or null | no | Paper bill no. (optional) |
| lines | array of object | yes |  |
| lines[].item_id | integer | yes | Record id |
| lines[].quantity | string | yes | pattern: ^\d{1,10}(\.\d{1,2})?$; Quantity as a string with up to 2 decimals, e.g. "3.00" |
| lines[].unit_price | string | yes | pattern: ^-?\d{1,12}(\.\d{1,2})?$; Money as a string with up to 2 decimals, e.g. "1250.00" |
| lines[].discount_type | string or null | no | enum: "percent", "amount" |
| lines[].discount_value | string | no | pattern: ^-?\d{1,12}(\.\d{1,2})?$; default: "0.00"; Money as a string with up to 2 decimals, e.g. "1250.00" |
| bill_discount_type | string or null | no | enum: "percent", "amount" |
| bill_discount_value | string | no | pattern: ^-?\d{1,12}(\.\d{1,2})?$; default: "0.00"; Money as a string with up to 2 decimals, e.g. "1250.00" |
| direct_costs | array of object | no | default: [] |
| direct_costs[].account_id | integer | yes | A direct expense account, e.g. Freight Inward |
| direct_costs[].amount | string | yes | pattern: ^-?\d{1,12}(\.\d{1,2})?$; Money as a string with up to 2 decimals, e.g. "1250.00" |
| direct_costs[].paid_from_cash_account_id | integer or null | no | Null = payable |
| settlements | array of object | yes | Must add up to the net total |
| settlements[].type | string | yes | enum: "cash", "credit", "party_receivable" |
| settlements[].amount | string | yes | pattern: ^-?\d{1,12}(\.\d{1,2})?$; Money as a string with up to 2 decimals, e.g. "1250.00" |
| settlements[].cash_account_id | integer or null | no | Required when type = cash |
| remarks | string or null | no |  |
| version | integer | yes | The `version` you received; mismatch → 409 STALE_VERSION |

Example from API:
```json
{
  "bill_discount_type": "amount",
  "bill_discount_value": "1675.80",
  "date": "2026-11-10",
  "direct_costs": [
    {
      "account_id": 41,
      "amount": "2095.80",
      "paid_from_cash_account_id": 1
    }
  ],
  "lines": [
    {
      "discount_type": "percent",
      "discount_value": "2.00",
      "item_id": 17,
      "quantity": "3.00",
      "unit_price": "57000.00"
    }
  ],
  "ref_no": "CWW-7781",
  "settlements": [
    {
      "amount": "65904.20",
      "cash_account_id": 1,
      "type": "cash"
    },
    {
      "amount": "100000.00",
      "type": "credit"
    }
  ],
  "supplier_id": 2
}
```

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "id": 201,
  "number": "PUR-0201",
  "ref_no": "CWW-7781",
  "date": "2026-11-10",
  "supplier_id": 2,
  "supplier": {
    "id": 2,
    "code": "S0001",
    "name": "Chiniot Wood Works"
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
      "quantity": "3.00",
      "unit_price": "57000.00",
      "line_amount": "171000.00",
      "discount_type": "percent",
      "discount_value": "2.00",
      "discount_amount": "3420.00",
      "bill_discount_share": "1675.80",
      "direct_cost_share": "2095.80",
      "net_amount": "168000.00",
      "unit_cost": "56000.00"
    }
  ],
  "gross_total": "171000.00",
  "line_discount_total": "3420.00",
  "bill_discount_type": "amount",
  "bill_discount_value": "1675.80",
  "bill_discount_amount": "1675.80",
  "direct_costs": [
    {
      "account_id": 41,
      "account": {
        "id": 41,
        "code": "5002",
        "name": "Freight / Carriage Inward"
      },
      "amount": "2095.80",
      "paid_from_cash_account_id": 3
    }
  ],
  "direct_cost_total": "2095.80",
  "net_total": "165904.20",
  "settlements": [
    {
      "type": "cash",
      "amount": "65904.20",
      "cash_account_id": 3
    },
    {
      "type": "credit",
      "amount": "100000.00"
    }
  ],
  "paid_amount": "65904.20",
  "balance_due": "100000.00",
  "status": "posted",
  "journal_id": 12,
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

### POST /api/v1/purchases/{item_id}/cancel
Cancel Purchase (reversal)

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
  "id": 201,
  "number": "PUR-0201",
  "ref_no": "CWW-7781",
  "date": "2026-11-10",
  "supplier_id": 2,
  "supplier": {
    "id": 2,
    "code": "S0001",
    "name": "Chiniot Wood Works"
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
      "quantity": "3.00",
      "unit_price": "57000.00",
      "line_amount": "171000.00",
      "discount_type": "percent",
      "discount_value": "2.00",
      "discount_amount": "3420.00",
      "bill_discount_share": "1675.80",
      "direct_cost_share": "2095.80",
      "net_amount": "168000.00",
      "unit_cost": "56000.00"
    }
  ],
  "gross_total": "171000.00",
  "line_discount_total": "3420.00",
  "bill_discount_type": "amount",
  "bill_discount_value": "1675.80",
  "bill_discount_amount": "1675.80",
  "direct_costs": [
    {
      "account_id": 41,
      "account": {
        "id": 41,
        "code": "5002",
        "name": "Freight / Carriage Inward"
      },
      "amount": "2095.80",
      "paid_from_cash_account_id": 3
    }
  ],
  "direct_cost_total": "2095.80",
  "net_total": "165904.20",
  "settlements": [
    {
      "type": "cash",
      "amount": "65904.20",
      "cash_account_id": 3
    },
    {
      "type": "credit",
      "amount": "100000.00"
    }
  ],
  "paid_amount": "65904.20",
  "balance_due": "100000.00",
  "status": "cancelled",
  "cancel_reason": "Entered by mistake",
  "journal_id": 12,
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

### GET /api/v1/purchases/{purchase_id}/returnable
Quantities still returnable

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| purchase_id | path | integer | yes |  |

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "purchase_id": 201,
  "lines": [
    {
      "purchase_line_id": 1,
      "item_id": 17,
      "purchased_quantity": "3.00",
      "returned_quantity": "1.00",
      "returnable_quantity": "2.00",
      "unit_price": "57000.00",
      "net_unit_price": "55301.40"
    }
  ]
}
```

### POST /api/v1/purchases/calculate
Totals, discounts and cost shares (nothing saved)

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
      "quantity": "3.00",
      "unit_price": "57000.00",
      "line_amount": "171000.00",
      "discount_type": "percent",
      "discount_value": "2.00",
      "discount_amount": "3420.00",
      "bill_discount_share": "1675.80",
      "direct_cost_share": "2095.80",
      "net_amount": "168000.00",
      "unit_cost": "56000.00"
    }
  ],
  "gross_total": "171000.00",
  "line_discount_total": "3420.00",
  "bill_discount_amount": "1675.80",
  "direct_cost_total": "2095.80",
  "net_total": "165904.20",
  "settlement_difference": "0.00",
  "warnings": [],
  "blocks": []
}
```

