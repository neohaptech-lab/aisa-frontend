<!-- compact -->
# API contract: accounts

Axios baseURL already ends with /api/v1. If a path below starts with /api/v1, drop that prefix in code.
Money and quantity are strings. Dates are YYYY-MM-DD. Backend is a stub (X-AISA-Stub: true).

## Module: accounts

### GET /api/v1/accounts
List accounts (`tree=true` → nested `children[]`, no paging)

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| page | query | integer | no | default: 1 |
| page_size | query | integer | no | default: 25 |
| search | query | string or null | no | Searches code and name |
| sort | query | string or null | no | code, name, level, account_type; `-` = desc |
| account_type | query | string or null | no | enum: "asset", "liability", "equity", "income", "expense" |
| level | query | string or null | no | enum: "type", "group", "ledger" |
| is_postable | query | boolean or null | no |  |
| is_active | query | boolean or null | no |  |
| parent_id | query | integer or null | no |  |
| tree | query | boolean | no | default: false |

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
| items[].name | string | yes |  |
| items[].level | string | yes | enum: "type", "group", "ledger" |
| items[].account_type | string | yes | enum: "asset", "liability", "equity", "income", "expense" |
| items[].parent_id | integer or null | yes |  |
| items[].nature | string or null | yes | enum: "direct", "indirect" |
| items[].is_system | boolean | yes |  |
| items[].is_active | boolean | yes |  |
| items[].is_postable | boolean | yes |  |
| items[].party_sub_ledger | boolean | yes |  |
| total | integer | yes |  |
| page | integer | yes |  |
| page_size | integer | yes |  |

### POST /api/v1/accounts
Create group or ledger account

**Request body** (application/json, required)

| field | type | required | notes |
|---|---|---|---|
| code | string | yes | pattern: ^[A-Za-z0-9][A-Za-z0-9\-./]*$ |
| name | string | yes |  |
| level | string | yes | enum: "group", "ledger"; `type` accounts are fixed (the five account types) |
| account_type | string | yes | enum: "asset", "liability", "equity", "income", "expense"; Must match the parent's type |
| parent_id | integer | yes | Record id |
| nature | string or null | no | enum: "direct", "indirect"; Income/expense only. Empty = take the parent's nature (FR-44) |
| party_sub_ledger | boolean | no | default: false |

Example from API:
```json
{
  "account_type": "expense",
  "code": "5115",
  "level": "ledger",
  "name": "Generator Fuel",
  "nature": "indirect",
  "parent_id": 47,
  "party_sub_ledger": false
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
| code | string | yes |  |
| name | string | yes |  |
| level | string | yes | enum: "type", "group", "ledger" |
| account_type | string | yes | enum: "asset", "liability", "equity", "income", "expense" |
| parent_id | integer or null | yes |  |
| nature | string or null | yes | enum: "direct", "indirect" |
| is_system | boolean | yes |  |
| is_active | boolean | yes |  |
| is_postable | boolean | yes |  |
| party_sub_ledger | boolean | yes |  |

### GET /api/v1/accounts/{account_id}
Get account

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| account_id | path | integer | yes |  |

**Response 200** (application/json)

(same fields as table #2)

### PUT /api/v1/accounts/{account_id}
Update account

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| account_id | path | integer | yes |  |

**Request body** (application/json, required)

| field | type | required | notes |
|---|---|---|---|
| code | string | yes | pattern: ^[A-Za-z0-9][A-Za-z0-9\-./]*$ |
| name | string | yes |  |
| level | string | yes | enum: "group", "ledger"; `type` accounts are fixed (the five account types) |
| account_type | string | yes | enum: "asset", "liability", "equity", "income", "expense"; Must match the parent's type |
| parent_id | integer | yes | Record id |
| nature | string or null | no | enum: "direct", "indirect"; Income/expense only. Empty = take the parent's nature (FR-44) |
| party_sub_ledger | boolean | no | default: false |
| version | integer | yes | The `version` you received; mismatch → 409 STALE_VERSION |

Example from API:
```json
{
  "account_type": "expense",
  "code": "5115",
  "level": "ledger",
  "name": "Generator Fuel & Oil",
  "nature": "indirect",
  "parent_id": 47,
  "party_sub_ledger": false,
  "version": 1
}
```

**Response 200** (application/json)

(same fields as table #2)

### POST /api/v1/accounts/{account_id}/activate
Activate account

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| account_id | path | integer | yes |  |

**Response 200** (application/json)

(same fields as table #2)

### POST /api/v1/accounts/{account_id}/deactivate
Deactivate account (not if mapped as a default: 422 ACCOUNT_IS_DEFAULT)

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| account_id | path | integer | yes |  |

**Response 200** (application/json)

(same fields as table #2)

