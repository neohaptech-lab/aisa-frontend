# AISA API Contract Summary (Auth, Dashboard, Parties)

Source: `https://aisa-api-dev.onrender.com/openapi.json` (v0.0.1) and live stub responses.

## Global Conventions

- **Base URL:** `VITE_API_URL` (`https://aisa-api-dev.onrender.com/api/v1`)
- **Auth header:** `Authorization: Bearer <access_token>`
- **Types:** Money and quantity/percent values are decimal **strings** (e.g. `"1250.00"`, `"12.50"`). Dates are `YYYY-MM-DD`; timestamps are ISO 8601 (`+05:00`).
- **Errors:** `{ "error": { "code": string, "message": string, "fields": Record<string, string> } }`
- **Pagination:** List endpoints return `{ "items": [], "total": number, "page": number, "page_size": number }`.

---

## 1. Auth (`auth`)

| Method | Path | Request Fields | Response Fields |
|---|---|---|---|
| `POST` | `/api/v1/auth/login` | Body: `username` (string, required), `password` (string, required) | `200`: `access_token`, `token_type`, `expires_in`, `user` (`id`, `username`, `full_name`, `email`, `phone`, `role`, `is_active`, `must_change_password`, `privileges`: `{ max_discount_percent, can_sell_below_cost, can_exceed_credit_limit, can_backdate }`) |
| `POST` | `/api/v1/auth/logout` | — | `204`: No body |
| `GET` | `/api/v1/auth/me` | — | `200`: `id`, `username`, `full_name`, `email`, `phone`, `role`, `is_active`, `must_change_password`, `privileges` (`max_discount_percent`, `can_sell_below_cost`, `can_exceed_credit_limit`, `can_backdate`) |
| `POST` | `/api/v1/auth/change-password` | Body: `current_password` (string, required), `new_password` (string, min 8, required) | `200`: `changed` (boolean) |
| `GET` | `/api/v1/setup/first-run` | — | `200`: `required` (boolean), `edition` (string) |
| `POST` | `/api/v1/setup/first-run` | Body: `admin` (`username`, `full_name`, `password`), `company` (`name`, `short_name`), `fiscal_year` (`start_date`, `end_date`) | `201`: Setup result object (stub returns `409 SETUP_ALREADY_DONE`) |

---

## 2. Dashboard (`dashboard`)

| Method | Path | Request Fields | Response Fields |
|---|---|---|---|
| `GET` | `/api/v1/dashboard` | — | `200`: `as_of`, `edition`, `version`, `today` (`sales`, `purchases`, `expenses`, `gross_profit`), `this_month` (`sales`, `purchases`, `expenses`, `gross_profit`), `cash_balances` (`[{ cash_account_id, name, kind, balance }]`), `total_receivables`, `total_payables`, `total_customer_advances`, `low_stock` (`[{ item_id, code, name, quantity, min_stock }]`), `overdue_loans` (`[{ loan_id, party, outstanding, expected_repayment_date }]`), `overdue_receivables` (`[{ party_id, party, amount, age_days }]`), `monthly_chart` (`[{ month, sales, gross_profit, net_profit }]`) |

---

## 3. Parties (`parties`)

Shared `PartyOut` fields: `id`, `version`, `code`, `legacy_code`, `name`, `is_customer`, `is_supplier`, `is_loan_party`, `is_walk_in`, `phone`, `cnic`, `address`, `credit_limit`, `opening_balance`, `opening_side` (`"debit" \| "credit"`), `opening_journal_id`, `is_active`, `created_at`, `created_by` (`{ id, full_name } \| null`), `updated_at`, `balances` (`BalancesOut`), `warnings` (`[{ code, message, line }]`).

Shared `BalancesOut` fields: `receivable`, `payable`, `advance_received`, `advance_paid`, `loan_given`, `loan_taken`, `net`, `net_side` (`"debit" \| "credit"`).

| Method | Path | Request Fields | Response Fields |
|---|---|---|---|
| `GET` | `/api/v1/parties` | Query: `page` (default 1), `page_size` (1–100, default 25), `search`, `sort` (`code \| name \| created_at`, `-` for desc), `is_customer`, `is_supplier`, `is_loan_party`, `is_active` | `200`: `items` (`PartyOut[]`), `total`, `page`, `page_size` |
| `POST` | `/api/v1/parties` | Body: `name` (required), `code`, `legacy_code`, `is_customer`, `is_supplier`, `is_loan_party`, `phone`, `cnic`, `address`, `credit_limit`, `opening_balance` (default `"0.00"`), `opening_side` (`"debit" \| "credit"`, default `"debit"`) | `201`: `PartyOut` |
| `GET` | `/api/v1/parties/check-duplicate` | Query: `phone`, `cnic`, `exclude_id` | `200`: `matches` (`[{ id, code, name, matched_on ("phone" \| "cnic") }]`) |
| `GET` | `/api/v1/parties/walk-in` | — | `200`: `PartyOut` |
| `GET` | `/api/v1/parties/{party_id}` | Path: `party_id` | `200`: `PartyOut` |
| `PUT` | `/api/v1/parties/{party_id}` | Path: `party_id`; Body: `name` (required), `version` (required), `code`, `legacy_code`, `is_customer`, `is_supplier`, `is_loan_party`, `phone`, `cnic`, `address`, `credit_limit`, `opening_balance`, `opening_side` | `200`: `PartyOut` |
| `POST` | `/api/v1/parties/{party_id}/deactivate` | Path: `party_id` | `200`: `PartyOut` |
| `POST` | `/api/v1/parties/{party_id}/activate` | Path: `party_id` | `200`: `PartyOut` |
| `GET` | `/api/v1/parties/{party_id}/balances` | Path: `party_id`; Query: `as_on` (`YYYY-MM-DD`) | `200`: `BalancesOut` |
| `GET` | `/api/v1/parties/{party_id}/ledger` | Path: `party_id`; Query: `from` (`YYYY-MM-DD`), `to` (`YYYY-MM-DD`), `with_items` (boolean, default false) | `200`: `party` (`{ id, code, name }`), `from`, `to`, `opening_balance`, `opening_side`, `rows` (`[{ date, journal_id, journal_number, number, source, source_id, ref_no, narration, account ({ id, code, name }), balance_type, remarks, debit, credit, balance, balance_side, items }]`), `total_debit`, `total_credit`, `closing_balance`, `closing_side`, `balances` (`BalancesOut`) |
| `GET` | `/api/v1/parties/{party_id}/outstanding` | Path: `party_id`; Query: `kind` (`"sale" \| "purchase"`, default `"sale"`) | `200`: `[{ document_type, document_id, number, date, total, outstanding, age_days }]` |
