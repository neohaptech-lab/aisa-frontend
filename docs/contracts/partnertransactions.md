<!-- compact -->
# API contract: partner-transactions

Axios baseURL already ends with /api/v1. If a path below starts with /api/v1, drop that prefix in code.
Money and quantity are strings. Dates are YYYY-MM-DD. Backend is a stub (X-AISA-Stub: true).

## Module: partner-transactions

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

[table #1]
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

[table #2]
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

### GET /api/v1/partner-transactions/{tx_id}
Get partner transaction

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| tx_id | path | integer | yes |  |

**Response 200** (application/json)

(same fields as table #2)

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

(same fields as table #2)

