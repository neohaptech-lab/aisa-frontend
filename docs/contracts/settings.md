<!-- compact -->
# API contract: settings

Axios baseURL already ends with /api/v1. If a path below starts with /api/v1, drop that prefix in code.
Money and quantity are strings. Dates are YYYY-MM-DD. Backend is a stub (X-AISA-Stub: true).

## Module: settings

### GET /api/v1/settings/company
Company profile

**Response 200** (application/json)

| field | type | required | notes |
|---|---|---|---|
| name | string | yes |  |
| short_name | string | yes |  |
| address | string or null | yes |  |
| phones | array of string | yes |  |
| email | string or null | yes |  |
| ntn | string or null | yes |  |
| logo_url | string or null | yes | Relative URL of the logo image, or null |
| version | integer | yes |  |

### PUT /api/v1/settings/company
Update company profile

**Request body** (application/json, required)

| field | type | required | notes |
|---|---|---|---|
| name | string | yes |  |
| short_name | string | yes | pattern: ^[A-Za-z0-9_\-]+$; Letters, digits, - and _ only (used in backup file names) |
| address | string or null | no |  |
| phones | array of string | no | default: [] |
| email | string or null | no | pattern: ^[^@\s]+@[^@\s]+\.[^@\s]+$ |
| ntn | string or null | no |  |
| version | integer | yes | The `version` you received; mismatch → 409 STALE_VERSION |

Example from API:
```json
{
  "address": "Main Boulevard, Lahore",
  "email": "info@example.com",
  "name": "Al-Noor Furniture Showroom",
  "phones": [
    "042-35000000"
  ],
  "short_name": "ALNOOR",
  "version": 1
}
```

**Response 200** (application/json)

| field | type | required | notes |
|---|---|---|---|
| name | string | yes |  |
| short_name | string | yes |  |
| address | string or null | yes |  |
| phones | array of string | yes |  |
| email | string or null | yes |  |
| ntn | string or null | yes |  |
| logo_url | string or null | yes | Relative URL of the logo image, or null |
| version | integer | yes |  |

### GET /api/v1/settings/company/logo
Logo image (public, so `<img src>` works without a token)

**Response 200** (image/png)

(no fields; type: any)

### POST /api/v1/settings/company/logo
Upload logo (multipart field `file`; PNG/JPEG/WebP, max 512 KB)

**Request body** (multipart/form-data, required)

| field | type | required | notes |
|---|---|---|---|
| file | string | yes | Logo image |

**Response 200** (application/json)

| field | type | required | notes |
|---|---|---|---|
| name | string | yes |  |
| short_name | string | yes |  |
| address | string or null | yes |  |
| phones | array of string | yes |  |
| email | string or null | yes |  |
| ntn | string or null | yes |  |
| logo_url | string or null | yes | Relative URL of the logo image, or null |
| version | integer | yes |  |

### GET /api/v1/settings/default-accounts
Default posting accounts: role → {id, code, name}

**Response 200** (application/json)

(no fields; type: any)

### PUT /api/v1/settings/default-accounts
Map default posting accounts (send only changed roles as `<role>_id`)

**Request body** (application/json, required)

[table #1]
| field | type | required | notes |
|---|---|---|---|
| cash_in_hand_id | integer or null | no | Record id |
| sales_id | integer or null | no | Record id |
| sales_return_id | integer or null | no | Record id |
| sales_discount_id | integer or null | no | Record id |
| discount_received_id | integer or null | no | Record id |
| purchase_return_id | integer or null | no | Record id |
| inventory_id | integer or null | no | Record id |
| cogs_id | integer or null | no | Record id |
| customer_receivables_id | integer or null | no | Record id |
| supplier_payables_id | integer or null | no | Record id |
| customer_advances_id | integer or null | no | Record id |
| advances_to_suppliers_id | integer or null | no | Record id |
| loans_to_persons_id | integer or null | no | Record id |
| loans_from_persons_id | integer or null | no | Record id |
| stock_gain_id | integer or null | no | Record id |
| stock_loss_id | integer or null | no | Record id |
| commission_expense_id | integer or null | no | Record id |
| commission_payable_id | integer or null | no | Record id |
| commission_income_id | integer or null | no | Record id |
| donation_id | integer or null | no | Record id |
| opening_balance_equity_id | integer or null | no | Record id |
| profit_and_loss_summary_id | integer or null | no | Record id |
| version | integer | yes | The `version` you received; mismatch → 409 STALE_VERSION |

Example from API:
```json
{
  "cash_in_hand_id": 3,
  "sales_id": 28,
  "version": 1
}
```

**Response 200** (application/json)

(no fields; type: any)

### GET /api/v1/settings/document-prefixes
Document number prefixes

**Response 200** (application/json)

(no fields; type: any)

### PUT /api/v1/settings/document-prefixes
Change prefixes (send only changed ones; numbering continues)

**Request body** (application/json, required)

[table #2]
| field | type | required | notes |
|---|---|---|---|
| sale | string or null | no | pattern: ^[A-Za-z0-9\-/]+$ |
| sale_return | string or null | no | pattern: ^[A-Za-z0-9\-/]+$ |
| purchase | string or null | no | pattern: ^[A-Za-z0-9\-/]+$ |
| purchase_return | string or null | no | pattern: ^[A-Za-z0-9\-/]+$ |
| journal | string or null | no | pattern: ^[A-Za-z0-9\-/]+$ |
| receipt | string or null | no | pattern: ^[A-Za-z0-9\-/]+$ |
| payment | string or null | no | pattern: ^[A-Za-z0-9\-/]+$ |
| advance | string or null | no | pattern: ^[A-Za-z0-9\-/]+$ |
| cash_transfer | string or null | no | pattern: ^[A-Za-z0-9\-/]+$ |
| set_off | string or null | no | pattern: ^[A-Za-z0-9\-/]+$ |
| loan | string or null | no | pattern: ^[A-Za-z0-9\-/]+$ |
| expense | string or null | no | pattern: ^[A-Za-z0-9\-/]+$ |
| income | string or null | no | pattern: ^[A-Za-z0-9\-/]+$ |
| stock_adjustment | string or null | no | pattern: ^[A-Za-z0-9\-/]+$ |
| donation | string or null | no | pattern: ^[A-Za-z0-9\-/]+$ |
| commission_payment | string or null | no | pattern: ^[A-Za-z0-9\-/]+$ |
| version | integer | yes | The `version` you received; mismatch → 409 STALE_VERSION |

Example from API:
```json
{
  "journal": "JV-",
  "purchase": "PUR-",
  "sale": "SAL-",
  "version": 1
}
```

**Response 200** (application/json)

(no fields; type: any)

### GET /api/v1/settings/options
System options

**Response 200** (application/json)

[table #3]
| field | type | required | notes |
|---|---|---|---|
| negative_stock_allowed | boolean | yes |  |
| below_cost_sale | string | yes | enum: "block", "warn", "allow" |
| credit_limit_mode | string | yes | enum: "block", "warn", "allow" |
| session_timeout_minutes | integer | yes |  |
| journal_approval_required | boolean | yes |  |
| donation_rule | object | yes |  |
| donation_rule.enabled | boolean | yes |  |
| donation_rule.percent_of_net_profit | string | yes |  |
| donation_rule.frequency | string | yes | enum: "monthly", "annual" |
| version | integer | yes |  |

### PUT /api/v1/settings/options
Update system options

**Request body** (application/json, required)

[table #4]
| field | type | required | notes |
|---|---|---|---|
| negative_stock_allowed | boolean | no | default: false |
| below_cost_sale | string | no | enum: "block", "warn", "allow"; default: "warn" |
| credit_limit_mode | string | no | enum: "block", "warn", "allow"; default: "warn" |
| session_timeout_minutes | integer | no | default: 30 |
| journal_approval_required | boolean | no | default: false |
| donation_rule | object | no |  |
| donation_rule.enabled | boolean | no | default: false |
| donation_rule.percent_of_net_profit | string | no | pattern: ^\d{1,3}(\.\d{1,2})?$; default: "0.00"; Percentage as a string, e.g. "12.50" = 12.5% |
| donation_rule.frequency | string | no | enum: "monthly", "annual"; default: "annual" |
| version | integer | yes | The `version` you received; mismatch → 409 STALE_VERSION |

Example from API:
```json
{
  "below_cost_sale": "warn",
  "credit_limit_mode": "warn",
  "donation_rule": {
    "enabled": false,
    "frequency": "annual",
    "percent_of_net_profit": "0.00"
  },
  "journal_approval_required": false,
  "negative_stock_allowed": false,
  "session_timeout_minutes": 30,
  "version": 1
}
```

**Response 200** (application/json)

(same fields as table #3)

