<!-- compact -->
# API contract: journals

Axios baseURL already ends with /api/v1. If a path below starts with /api/v1, drop that prefix in code.
Money and quantity are strings. Dates are YYYY-MM-DD. Backend is a stub (X-AISA-Stub: true).

## Module: journals

### GET /api/v1/journals
List journals

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| page | query | integer | no | default: 1 |
| page_size | query | integer | no | default: 25 |
| search | query | string or null | no | Searches number, narration, source ref, ref no |
| sort | query | string or null | no | date, number, created_at; `-` = desc (default) |
| from | query | string (date) or null | no | YYYY-MM-DD (inclusive) |
| to | query | string (date) or null | no | YYYY-MM-DD (inclusive) |
| source | query | string or null | no | enum: "manual", "sale", "sale_return", "purchase", "purchase_return", "receipt", "payment", "advance", "advance_refund", "cash_transfer", "set_off", "loan", "loan_repayment", "expense", "income", "stock_adjustment", "opening", "commission", "donation", "partner", "closing", "reversal" |
| account_id | query | integer or null | no | Journals with a line on this account |
| status | query | string or null | no | enum: "posted", "cancelled", "pending_approval" |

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
| items[].narration | string | yes |  |
| items[].ref_no | string or null | yes |  |
| items[].source | string | yes |  |
| items[].source_id | integer or null | yes |  |
| items[].source_ref | string or null | yes |  |
| items[].reverses_id | integer or null | yes |  |
| items[].reversed_by_id | integer or null | yes |  |
| items[].status | string | yes | enum: "posted", "cancelled", "pending_approval" |
| items[].cancel_reason | string or null | yes |  |
| items[].approved_at | string (date-time) or null | yes |  |
| items[].lines | array of object | yes |  |
| items[].lines[].id | integer | yes |  |
| items[].lines[].line_no | integer | yes |  |
| items[].lines[].account_id | integer | yes |  |
| items[].lines[].account | object | yes | Small embedded object next to an `_id` field. |
| items[].lines[].account.id | integer | yes |  |
| items[].lines[].account.code | string | yes |  |
| items[].lines[].account.name | string | yes |  |
| items[].lines[].party_id | integer or null | yes |  |
| items[].lines[].party | object or null | no | Small embedded object next to an `_id` field. |
| items[].lines[].party.id | integer | yes |  |
| items[].lines[].party.code | string | yes |  |
| items[].lines[].party.name | string | yes |  |
| items[].lines[].debit | string | yes |  |
| items[].lines[].credit | string | yes |  |
| items[].lines[].remarks | string or null | yes |  |
| items[].total_debit | string | yes |  |
| items[].total_credit | string | yes |  |
| total | integer | yes |  |
| page | integer | yes |  |
| page_size | integer | yes |  |

### POST /api/v1/journals
Create manual journal voucher (Inventory/COGS not allowed; debits = credits)

**Request body** (application/json, required)

[table #2]
| field | type | required | notes |
|---|---|---|---|
| date | string (date) | yes |  |
| narration | string | yes |  |
| ref_no | string or null | no | Paper voucher no. |
| lines | array of object | yes | Two or more lines; each line has a debit or a credit |
| lines[].account_id | integer | yes | Record id |
| lines[].party_id | integer or null | no | Required on party sub-ledger accounts (receivables, payables, advances, loans); the party must have the matching type |
| lines[].debit | string | no | pattern: ^-?\d{1,12}(\.\d{1,2})?$; default: "0.00"; Money as a string with up to 2 decimals, e.g. "1250.00" |
| lines[].credit | string | no | pattern: ^-?\d{1,12}(\.\d{1,2})?$; default: "0.00"; Money as a string with up to 2 decimals, e.g. "1250.00" |
| lines[].remarks | string or null | no |  |

Example from API:
```json
{
  "date": "2026-11-20",
  "lines": [
    {
      "account_id": 50,
      "credit": "0.00",
      "debit": "45000.00"
    },
    {
      "account_id": 2,
      "credit": "45000.00",
      "debit": "0.00"
    }
  ],
  "narration": "Rent for November paid by partner"
}
```

**Response 201** (application/json)

[table #3]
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
| narration | string | yes |  |
| ref_no | string or null | yes |  |
| source | string | yes |  |
| source_id | integer or null | yes |  |
| source_ref | string or null | yes |  |
| reverses_id | integer or null | yes |  |
| reversed_by_id | integer or null | yes |  |
| status | string | yes | enum: "posted", "cancelled", "pending_approval" |
| cancel_reason | string or null | yes |  |
| approved_at | string (date-time) or null | yes |  |
| lines | array of object | yes |  |
| lines[].id | integer | yes |  |
| lines[].line_no | integer | yes |  |
| lines[].account_id | integer | yes |  |
| lines[].account | object | yes | Small embedded object next to an `_id` field. |
| lines[].account.id | integer | yes |  |
| lines[].account.code | string | yes |  |
| lines[].account.name | string | yes |  |
| lines[].party_id | integer or null | yes |  |
| lines[].party | object or null | no | Small embedded object next to an `_id` field. |
| lines[].party.id | integer | yes |  |
| lines[].party.code | string | yes |  |
| lines[].party.name | string | yes |  |
| lines[].debit | string | yes |  |
| lines[].credit | string | yes |  |
| lines[].remarks | string or null | yes |  |
| total_debit | string | yes |  |
| total_credit | string | yes |  |

### GET /api/v1/journals/{journal_id}
Get journal

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| journal_id | path | integer | yes |  |

**Response 200** (application/json)

(same fields as table #3)

### POST /api/v1/journals/{journal_id}/approve
Approve a journal waiting for approval

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| journal_id | path | integer | yes |  |

**Response 200** (application/json)

(same fields as table #3)

### POST /api/v1/journals/{journal_id}/reverse
Reverse a manual journal → the new reversing journal (pending: just cancelled)

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| journal_id | path | integer | yes |  |

**Request body** (application/json, required)

| field | type | required | notes |
|---|---|---|---|
| reason | string | yes |  |
| date | string (date) or null | no | Defaults to today |

Example from API:
```json
{
  "reason": "Wrong account used"
}
```

**Response 201** (application/json)

(same fields as table #3)

