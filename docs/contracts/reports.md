<!-- compact -->
# API contract: reports

Axios baseURL already ends with /api/v1. If a path below starts with /api/v1, drop that prefix in code.
Money and quantity are strings. Dates are YYYY-MM-DD. Backend is a stub (X-AISA-Stub: true).

## Module: reports

### GET /api/v1/reports
List available reports

**Response 200** (application/json)

(no fields; type: array of any)

Example from API:
```json
[
  {
    "name": "debtors",
    "title": "Debtors / Receivables"
  },
  {
    "name": "creditors",
    "title": "Creditors / Payables"
  },
  {
    "name": "loans-given",
    "title": "Loans to Persons"
  },
  {
    "name": "loans-taken",
    "title": "Loans from Persons"
  },
  {
    "name": "customer-advances",
    "title": "Advances Received from Customers"
  },
  {
    "name": "party-ledger",
    "title": "Party Ledger"
  },
  {
    "name": "account-ledger",
    "title": "Account Ledger"
  },
  {
    "name": "cash-book",
    "title": "Cash Book / Bank Book"
  },
  {
    "name": "day-book",
    "title": "Day Book"
  },
  {
    "name": "trial-balance",
    "title": "Trial Balance"
  },
  {
    "name": "trading-profit-loss",
    "title": "Trading and Profit & Loss Account"
  },
  {
    "name": "balance-sheet",
    "title": "Balance Sheet"
  },
  {
    "name": "partner-capital",
    "title": "Partner Capital"
  },
  {
    "name": "profit",
    "title": "Daily / Period Profit"
  },
  {
    "name": "sales",
    "title": "Sales Report"
  },
  {
    "name": "purchases",
    "title": "Purchase Report"
  },
  {
    "name": "returns",
    "title": "Sale and Purchase Returns"
  },
  {
    "name": "discounts",
    "title": "Discounts"
  },
  {
    "name": "commission",
    "title": "Commission"
  },
  {
    "name": "donations",
    "title": "Donations"
  },
  {
    "name": "stock-availability",
    "title": "Stock Availability"
  },
  {
    "name": "item-stock-ledger",
    "title": "Item Stock Ledger"
  },
  {
    "name": "stock-valuation",
    "title": "Stock Valuation"
  },
  {
    "name": "stock-adjustments",
    "title": "Stock Adjustments"
  },
  {
    "name": "inventory-in-out",
    "title": "Inventory In / Out"
  },
  {
    "name": "party-transactions-items",
    "title": "Supplier / Customer Transactions with Items"
  },
  {
    "name": "chart-of-accounts",
    "title": "Chart of Accounts"
  },
  {
    "name": "annual-pack",
    "title": "Annual Report Pack"
  }
]
```

### GET /api/v1/reports/{name}
Run a report (format=json|pdf|xlsx; extra params per report, see contract §4.12)

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| name | path | string | yes | enum: "debtors", "creditors", "loans-given", "loans-taken", "customer-advances", "party-ledger", "account-ledger", "cash-book", "day-book", "trial-balance", "trading-profit-loss", "balance-sheet", "partner-capital", "profit", "sales", "purchases", "returns", "discounts", "commission", "donations", "stock-availability", "item-stock-ledger", "stock-valuation", "stock-adjustments", "inventory-in-out", "party-transactions-items", "chart-of-accounts", "annual-pack" |
| format | query | string | no | enum: "json", "pdf", "xlsx"; default: "json" |

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "name": "trial-balance",
  "header": {
    "company": {
      "name": "Al-Noor Furniture Showroom",
      "short_name": "ALNOOR",
      "address": "Main Boulevard, Lahore"
    },
    "generated_at": "2026-11-29T10:15:00+05:00",
    "generated_by": "Dev Admin"
  },
  "title": "Trial Balance",
  "params": {
    "as_on": "2026-11-30"
  },
  "data": {
    "as_on": "2026-11-30",
    "rows": [
      {
        "account": {
          "id": 3,
          "code": "1001",
          "name": "Cash in Hand"
        },
        "account_type": "asset",
        "debit": "180000.00",
        "credit": "0.00"
      },
      {
        "account": {
          "id": 20,
          "code": "4001",
          "name": "Sales"
        },
        "account_type": "income",
        "debit": "0.00",
        "credit": "30000.00"
      },
      {
        "account": {
          "id": 18,
          "code": "3003",
          "name": "Opening Balance Equity"
        },
        "account_type": "equity",
        "debit": "0.00",
        "credit": "150000.00"
      }
    ],
    "total_debit": "180000.00",
    "total_credit": "180000.00",
    "is_balanced": true
  }
}
```

