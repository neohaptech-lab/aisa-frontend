# API rules and error codes (from the top of /docs)


Backend API for **AISA** (Advanced Inventory, Sales & Accounting System).

> **Stub data:** until a module is built, its endpoints return **sample data**
> (response header `X-AISA-Stub: true`). Writes are validated and answered like the real API,
> but **nothing is saved**. Shapes can still change when a module is built; each change is
> announced. Open an endpoint, click **Try it out**, and the body is pre-filled with an example.

## Conventions
| Topic | Rule |
|---|---|
| Base path | `/api/v1` (health: `GET /api/health`, gives `env`, `edition`, `version`) |
| Auth | `Authorization: Bearer <access_token>` from `POST /api/v1/auth/login`. Until Phase 10 staging ignores the token and treats you as the dev admin; send it anyway. On `401` go to the login page |
| Names | `snake_case` |
| Money | **String** with 2 decimals: `"1250.00"`. Never a JSON number |
| Quantity / percent | String: `"3.00"`, `"12.50"` (= 12.5%) |
| Dates | `YYYY-MM-DD`; timestamps ISO 8601 with `+05:00` |
| IDs | Integer `id`. Document numbers are separate strings (`"SAL-1042"`); `ref_no` = paper bill no. |
| Related records | Read: `"customer_id": 1, "customer": {"id":1,"code":"C0001","name":"Ahmed Khan"}`. Write: send only the `_id` |
| Lists | `?page=1&page_size=25&search=&sort=-date` → `{"items": [], "total": 0, "page": 1, "page_size": 25}`; `page_size` max 100; date filters `from`, `to` |
| Unknown fields | Rejected with `400 VALIDATION_ERROR` (catches typos) |
| Concurrency | Editable records have `version`; send it back on `PUT`; mismatch → `409 STALE_VERSION` |
| Cancel | `POST /<resource>/{id}/cancel` with `{"reason": "..."}`; nothing is ever deleted |
| Masters | `POST /<resource>/{id}/deactivate` and `/activate` |
| Totals | Use `/sales/calculate` and `/purchases/calculate` for totals, discounts and warnings; don't compute money to save |
| Warnings | Non-blocking issues come back in `warnings: [{code, message, line}]`; resend with `confirm_warnings: true` |

## Errors
Every error has the same shape. Show `message` to the user; branch on `code`; `fields` maps a field
path (e.g. `lines[0].quantity`) to its problem.
```json
{ "error": { "code": "STOCK_NOT_AVAILABLE", "message": "Only 2 in stock", "fields": {} } }
```

| HTTP | Codes |
|---|---|
| 400 | `VALIDATION_ERROR`, `BAD_REQUEST`, `WEAK_PASSWORD`, `CONFIRMATION_REQUIRED` |
| 401 | `NOT_AUTHENTICATED`, `INVALID_CREDENTIALS`, `SESSION_EXPIRED` |
| 403 | `FORBIDDEN` (role not allowed) |
| 404 | `NOT_FOUND` |
| 409 | `STALE_VERSION`, `PERIOD_CLOSED`, `ALREADY_CANCELLED`, `ALREADY_REVERSED`, `USERNAME_TAKEN`, `ACCOUNT_CODE_TAKEN`, `PARTY_CODE_TAKEN`, `ITEM_CODE_TAKEN`, `SETUP_ALREADY_DONE`, `EARLIER_PERIOD_OPEN`, `MONTHS_NOT_CLOSED`, `CONFLICT` |
| 422 | `BUSINESS_RULE`, `UNBALANCED_ENTRY`, `OPENING_NOT_BALANCED`, `ACCOUNT_NOT_ALLOWED`, `ACCOUNT_IS_DEFAULT`, `ACCOUNT_HAS_TRANSACTIONS`, `SHARES_NOT_100`, `LAST_ADMINISTRATOR`, `STOCK_NOT_AVAILABLE`, `NEGATIVE_STOCK`, `DISCOUNT_LIMIT_EXCEEDED`, `BELOW_COST_BLOCKED`, `CREDIT_LIMIT_EXCEEDED`, `WALK_IN_NO_CREDIT`, `SETTLEMENT_MISMATCH`, `ADVANCE_NOT_ENOUGH`, `RETURN_EXCEEDS_SOLD`, `RETURN_EXCEEDS_PURCHASED`, `ALLOCATION_EXCEEDS_OUTSTANDING`, `EXCESS_NEEDS_CONFIRMATION`, `SET_OFF_EXCEEDS_BALANCE`, `LOAN_EXCEEDS_OUTSTANDING`, `INSUFFICIENT_CASH`, `CHECKLIST_FAILED` |
| 423 | `ACCOUNT_LOCKED` (5 failed logins) |
| 500 | `INTERNAL_ERROR` |
| 501 | `NOT_IMPLEMENTED_IN_STUB` (file downloads not in the stub yet) |

## Stub test values
- Login: any username; password `wrong` → 401, `locked` → 423.
- Sample ids that exist: party 1, 2, 3; item 17, 21; sale 1042; purchase 201; journal 1; cash account 1, 2, 3.

