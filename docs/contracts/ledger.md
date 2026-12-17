<!-- compact -->
# API contract: ledger

Axios baseURL already ends with /api/v1. If a path below starts with /api/v1, drop that prefix in code.
Money and quantity are strings. Dates are YYYY-MM-DD. Backend is a stub (X-AISA-Stub: true).

## Module: ledger

### GET /api/v1/ledger/accounts/{account_id}
Account ledger with opening and running balance

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| account_id | path | integer | yes |  |
| from | query | string (date) or null | no | Default: fiscal year start |
| to | query | string (date) or null | no | Default: today |
| party_id | query | integer or null | no |  |

**Response 200** (application/json)

[table #1]
| field | type | required | notes |
|---|---|---|---|
| account | object | yes | Small embedded object next to an `_id` field. |
| account.id | integer | yes |  |
| account.code | string | yes |  |
| account.name | string | yes |  |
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
| rows[].party | object or null | no | Small embedded object next to an `_id` field. |
| rows[].party.id | integer | yes |  |
| rows[].party.code | string | yes |  |
| rows[].party.name | string | yes |  |
| rows[].remarks | string or null | yes |  |
| rows[].debit | string | yes |  |
| rows[].credit | string | yes |  |
| rows[].balance | string | yes |  |
| rows[].balance_side | string | yes | enum: "debit", "credit" |
| total_debit | string | yes |  |
| total_credit | string | yes |  |
| closing_balance | string | yes |  |
| closing_side | string | yes | enum: "debit", "credit" |

