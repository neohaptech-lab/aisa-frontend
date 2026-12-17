<!-- compact -->
# API contract: closing

Axios baseURL already ends with /api/v1. If a path below starts with /api/v1, drop that prefix in code.
Money and quantity are strings. Dates are YYYY-MM-DD. Backend is a stub (X-AISA-Stub: true).

## Module: closing

### GET /api/v1/closing/periods
Months and their closing status

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| fiscal_year_id | query | integer or null | no |  |

**Response 200** (application/json)

(no fields; type: array of any)

Example from API:
```json
[
  {
    "period_id": 1,
    "name": "Jul 2026",
    "start_date": "2026-07-01",
    "end_date": "2026-07-31",
    "status": "closed",
    "closed_at": "2026-11-29T10:15:00+05:00",
    "closed_by": {
      "id": 1,
      "full_name": "Dev Admin"
    },
    "summary": {
      "closing_stock_value": "1250000.00",
      "gross_profit": "310000.00",
      "net_profit": "185000.00",
      "partner_shares": [
        {
          "partner_id": 1,
          "amount": "111000.00"
        },
        {
          "partner_id": 2,
          "amount": "74000.00"
        }
      ]
    }
  },
  {
    "period_id": 5,
    "name": "Nov 2026",
    "start_date": "2026-11-01",
    "end_date": "2026-11-30",
    "status": "open"
  }
]
```

### GET /api/v1/closing/periods/{period_id}/checklist
Pre-closing checklist

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| period_id | path | integer | yes |  |

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "period_id": 5,
  "can_close": false,
  "checks": [
    {
      "code": "EARLIER_MONTHS_CLOSED",
      "ok": false,
      "message": "Aug-Oct 2026 are still open",
      "items": []
    },
    {
      "code": "UNAPPROVED_JOURNALS",
      "ok": true,
      "message": "None",
      "items": []
    },
    {
      "code": "NEGATIVE_STOCK",
      "ok": true,
      "message": "None",
      "items": []
    },
    {
      "code": "NEGATIVE_CASH",
      "ok": true,
      "message": "None",
      "items": []
    }
  ]
}
```

### POST /api/v1/closing/periods/{period_id}/close
Close and lock a month (stub: always 'earlier month open')

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| period_id | path | integer | yes |  |

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "period_id": 1,
  "name": "Jul 2026",
  "start_date": "2026-07-01",
  "end_date": "2026-07-31",
  "status": "closed",
  "closed_at": "2026-11-29T10:15:00+05:00",
  "closed_by": {
    "id": 1,
    "full_name": "Dev Admin"
  },
  "summary": {
    "closing_stock_value": "1250000.00",
    "gross_profit": "310000.00",
    "net_profit": "185000.00",
    "partner_shares": [
      {
        "partner_id": 1,
        "amount": "111000.00"
      },
      {
        "partner_id": 2,
        "amount": "74000.00"
      }
    ]
  }
}
```

### POST /api/v1/closing/periods/{period_id}/reopen
Re-open the last closed month

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| period_id | path | integer | yes |  |

**Request body** (application/json, required)

| field | type | required | notes |
|---|---|---|---|
| reason | string | yes |  |

Example from API:
```json
{
  "reason": "Correction needed in purchase entry"
}
```

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "period_id": 1,
  "name": "Jul 2026",
  "start_date": "2026-07-01",
  "end_date": "2026-07-31",
  "status": "open",
  "summary": {
    "closing_stock_value": "1250000.00",
    "gross_profit": "310000.00",
    "net_profit": "185000.00",
    "partner_shares": [
      {
        "partner_id": 1,
        "amount": "111000.00"
      },
      {
        "partner_id": 2,
        "amount": "74000.00"
      }
    ]
  }
}
```

### POST /api/v1/closing/years/{fiscal_year_id}/close
Annual closing, takes a backup first (stub: always 'months not closed')

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| fiscal_year_id | path | integer | yes |  |

**Request body** (application/json, required)

| field | type | required | notes |
|---|---|---|---|
| confirm | boolean | yes | Must be true |
| donation_amount | string | no | pattern: ^-?\d{1,12}(\.\d{1,2})?$; default: "0.00"; As shown in the preview |

Example from API:
```json
{
  "confirm": true,
  "donation_amount": "0.00"
}
```

**Response 200** (application/json)

(no fields; type: object)

### GET /api/v1/closing/years/{fiscal_year_id}/preview
Annual closing preview

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| fiscal_year_id | path | integer | yes |  |

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "fiscal_year_id": 1,
  "can_close": false,
  "blocking_reason": "All 12 months must be closed first",
  "net_profit": "2150000.00",
  "donation": {
    "rule_percent": "0.00",
    "amount": "0.00"
  },
  "distributable_profit": "2150000.00",
  "partner_distribution": [
    {
      "partner_id": 1,
      "name": "Muhammad Aslam",
      "share_percent": "60.00",
      "amount": "1290000.00",
      "drawings_closed": "300000.00"
    },
    {
      "partner_id": 2,
      "name": "Imran Aslam",
      "share_percent": "40.00",
      "amount": "860000.00",
      "drawings_closed": "150000.00"
    }
  ],
  "reports": {
    "trading_pl": "/api/v1/reports/trading-profit-loss?fiscal_year_id=1",
    "balance_sheet": "/api/v1/reports/balance-sheet?as_on=2027-06-30"
  }
}
```

