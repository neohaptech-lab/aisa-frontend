<!-- compact -->
# API contract: dashboard

Axios baseURL already ends with /api/v1. If a path below starts with /api/v1, drop that prefix in code.
Money and quantity are strings. Dates are YYYY-MM-DD. Backend is a stub (X-AISA-Stub: true).

## Module: dashboard

### GET /api/v1/dashboard
Dashboard figures

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "as_of": "2026-11-29T10:15:00+05:00",
  "edition": "online",
  "version": "0.0.1",
  "today": {
    "sales": "75000.00",
    "purchases": "0.00",
    "expenses": "0.00",
    "gross_profit": "20500.00"
  },
  "this_month": {
    "sales": "1850000.00",
    "purchases": "1120000.00",
    "expenses": "165000.00",
    "gross_profit": "512000.00"
  },
  "cash_balances": [
    {
      "cash_account_id": 1,
      "name": "Cash in Hand",
      "kind": "cash",
      "balance": "180000.00"
    },
    {
      "cash_account_id": 2,
      "name": "Meezan Bank - Current",
      "kind": "bank",
      "balance": "420000.00"
    }
  ],
  "total_receivables": "640000.00",
  "total_payables": "385000.00",
  "total_customer_advances": "25000.00",
  "low_stock": [
    {
      "item_id": 21,
      "code": "BD004",
      "name": "King Bed (Deco Paint)",
      "quantity": "1.00",
      "min_stock": "1.00"
    }
  ],
  "overdue_loans": [
    {
      "loan_id": 1,
      "party": "Kashif Mehmood",
      "outstanding": "30000.00",
      "expected_repayment_date": "2026-11-15"
    }
  ],
  "overdue_receivables": [
    {
      "party_id": 1,
      "party": "Ahmed Khan",
      "amount": "15000.00",
      "age_days": 95
    }
  ],
  "monthly_chart": [
    {
      "month": "2026-07",
      "sales": "1640000.00",
      "gross_profit": "310000.00",
      "net_profit": "185000.00"
    }
  ]
}
```

