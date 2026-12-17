<!-- compact -->
# API contract: opening-balances

Axios baseURL already ends with /api/v1. If a path below starts with /api/v1, drop that prefix in code.
Money and quantity are strings. Dates are YYYY-MM-DD. Backend is a stub (X-AISA-Stub: true).

## Module: opening-balances

### GET /api/v1/opening-balances
Opening balances (draft)

**Response 200** (application/json)

[table #1]
| field | type | required | notes |
|---|---|---|---|
| as_on | string (date) or null | yes |  |
| status | string | yes | enum: "draft", "posted" |
| lines | array of object | yes |  |
| lines[].account_id | integer | yes |  |
| lines[].account | object | yes | Small embedded object next to an `_id` field. |
| lines[].account.id | integer | yes |  |
| lines[].account.code | string | yes |  |
| lines[].account.name | string | yes |  |
| lines[].debit | string | yes |  |
| lines[].credit | string | yes |  |
| total_debit | string | yes |  |
| total_credit | string | yes |  |
| difference | string | yes | total_debit − total_credit; must be 0 to post |
| is_balanced | boolean | yes |  |
| journal_id | integer or null | no | The opening journal once posted |
| version | integer | yes |  |

### PUT /api/v1/opening-balances
Save opening balances (replaces all lines; unbalanced allowed while draft)

**Request body** (application/json, required)

| field | type | required | notes |
|---|---|---|---|
| as_on | string (date) | yes | Go-live date; must fall inside a fiscal year |
| lines | array of object | yes | The full list (replaces what was saved). Unbalanced is allowed while draft |
| lines[].account_id | integer | yes | Record id |
| lines[].debit | string | no | pattern: ^-?\d{1,12}(\.\d{1,2})?$; default: "0.00"; Money as a string with up to 2 decimals, e.g. "1250.00" |
| lines[].credit | string | no | pattern: ^-?\d{1,12}(\.\d{1,2})?$; default: "0.00"; Money as a string with up to 2 decimals, e.g. "1250.00" |
| version | integer | yes | The `version` you received; mismatch → 409 STALE_VERSION |

Example from API:
```json
{
  "as_on": "2026-07-01",
  "lines": [
    {
      "account_id": 3,
      "credit": "0.00",
      "debit": "150000.00"
    },
    {
      "account_id": 37,
      "credit": "150000.00",
      "debit": "0.00"
    }
  ],
  "version": 1
}
```

**Response 200** (application/json)

(same fields as table #1)

### POST /api/v1/opening-balances/post
Post opening balances to the ledger (only when balanced; once)

**Response 200** (application/json)

(same fields as table #1)

