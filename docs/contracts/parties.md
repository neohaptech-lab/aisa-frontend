<!-- compact -->
# API contract: parties

Axios baseURL already ends with /api/v1. If a path below starts with /api/v1, drop that prefix in code.
Money and quantity are strings. Dates are YYYY-MM-DD. Backend is a stub (X-AISA-Stub: true).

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

### POST /api/v1/parties
Add party (opening balance posts to the ledger)

**Request body** (application/json, required)

[table #2]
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

### GET /api/v1/parties/{party_id}
Get party

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| party_id | path | integer | yes |  |

**Response 200** (application/json)

(same fields as table #3)

### PUT /api/v1/parties/{party_id}
Update party

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| party_id | path | integer | yes |  |

**Request body** (application/json, required)

[table #4]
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

(same fields as table #3)

### POST /api/v1/parties/{party_id}/activate
Activate party

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| party_id | path | integer | yes |  |

**Response 200** (application/json)

(same fields as table #3)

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

### POST /api/v1/parties/{party_id}/deactivate
Deactivate party

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| party_id | path | integer | yes |  |

**Response 200** (application/json)

(same fields as table #3)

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

[table #5]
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

### GET /api/v1/parties/walk-in
The Walk-in Customer

**Response 200** (application/json)

(same fields as table #3)

