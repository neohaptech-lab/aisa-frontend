<!-- compact -->
# API contract: loans

Axios baseURL already ends with /api/v1. If a path below starts with /api/v1, drop that prefix in code.
Money and quantity are strings. Dates are YYYY-MM-DD. Backend is a stub (X-AISA-Stub: true).

## Module: loans

### GET /api/v1/loans
List Loan

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| page | query | integer | no | default: 1 |
| page_size | query | integer | no | default: 25 |
| search | query | string or null | no | Searches name, code, number |
| sort | query | string or null | no | Field name, `-` prefix for descending |

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "items": [
    {
      "id": 1,
      "number": "LON-0001",
      "direction": "given",
      "date": "2026-10-01",
      "party_id": 4,
      "party": {
        "id": 4,
        "code": "L0001",
        "name": "Kashif Mehmood"
      },
      "amount": "50000.00",
      "repaid": "20000.00",
      "written_off": "0.00",
      "outstanding": "30000.00",
      "expected_repayment_date": "2026-11-15",
      "is_overdue": true,
      "cash_account_id": 1,
      "status": "posted",
      "repayments": [
        {
          "id": 1,
          "number": "LON-0002",
          "date": "2026-11-01",
          "amount": "20000.00",
          "cash_account_id": 1
        }
      ],
      "version": 1,
      "created_at": "2026-11-29T10:15:00+05:00",
      "created_by": {
        "id": 1,
        "full_name": "Dev Admin"
      }
    }
  ],
  "total": 1,
  "page": 1,
  "page_size": 25
}
```

### POST /api/v1/loans
Create Loan

**Request body** (application/json, required)

| field | type | required | notes |
|---|---|---|---|
| direction | string | yes | enum: "given", "taken" |
| date | string (date) | yes |  |
| party_id | integer | yes | Record id |
| amount | string | yes | pattern: ^-?\d{1,12}(\.\d{1,2})?$; Money as a string with up to 2 decimals, e.g. "1250.00" |
| cash_account_id | integer | yes | Record id |
| expected_repayment_date | string (date) or null | no |  |
| remarks | string or null | no |  |

Example from API:
```json
{
  "amount": "50000.00",
  "cash_account_id": 1,
  "date": "2026-10-01",
  "direction": "given",
  "expected_repayment_date": "2026-11-15",
  "party_id": 4
}
```

**Response 201** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "id": 1,
  "number": "LON-0001",
  "direction": "given",
  "date": "2026-10-01",
  "party_id": 4,
  "party": {
    "id": 4,
    "code": "L0001",
    "name": "Kashif Mehmood"
  },
  "amount": "50000.00",
  "repaid": "20000.00",
  "written_off": "0.00",
  "outstanding": "30000.00",
  "expected_repayment_date": "2026-11-15",
  "is_overdue": true,
  "cash_account_id": 1,
  "status": "posted",
  "repayments": [
    {
      "id": 1,
      "number": "LON-0002",
      "date": "2026-11-01",
      "amount": "20000.00",
      "cash_account_id": 1
    }
  ],
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

### GET /api/v1/loans/{item_id}
Get Loan

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| item_id | path | integer | yes |  |

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "id": 1,
  "number": "LON-0001",
  "direction": "given",
  "date": "2026-10-01",
  "party_id": 4,
  "party": {
    "id": 4,
    "code": "L0001",
    "name": "Kashif Mehmood"
  },
  "amount": "50000.00",
  "repaid": "20000.00",
  "written_off": "0.00",
  "outstanding": "30000.00",
  "expected_repayment_date": "2026-11-15",
  "is_overdue": true,
  "cash_account_id": 1,
  "status": "posted",
  "repayments": [
    {
      "id": 1,
      "number": "LON-0002",
      "date": "2026-11-01",
      "amount": "20000.00",
      "cash_account_id": 1
    }
  ],
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

### POST /api/v1/loans/{item_id}/cancel
Cancel Loan (reversal)

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| item_id | path | integer | yes |  |

**Request body** (application/json, required)

| field | type | required | notes |
|---|---|---|---|
| reason | string | yes | Why it is being cancelled (required, goes to the audit log) |

Example from API:
```json
{
  "reason": "Entered by mistake"
}
```

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "id": 1,
  "number": "LON-0001",
  "direction": "given",
  "date": "2026-10-01",
  "party_id": 4,
  "party": {
    "id": 4,
    "code": "L0001",
    "name": "Kashif Mehmood"
  },
  "amount": "50000.00",
  "repaid": "20000.00",
  "written_off": "0.00",
  "outstanding": "30000.00",
  "expected_repayment_date": "2026-11-15",
  "is_overdue": true,
  "cash_account_id": 1,
  "status": "cancelled",
  "cancel_reason": "Entered by mistake",
  "repayments": [
    {
      "id": 1,
      "number": "LON-0002",
      "date": "2026-11-01",
      "amount": "20000.00",
      "cash_account_id": 1
    }
  ],
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

### POST /api/v1/loans/{loan_id}/repayments
Recovery (loan given) or repayment (loan taken)

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| loan_id | path | integer | yes |  |

**Request body** (application/json, required)

| field | type | required | notes |
|---|---|---|---|
| date | string (date) | yes |  |
| amount | string | yes | pattern: ^-?\d{1,12}(\.\d{1,2})?$; Money as a string with up to 2 decimals, e.g. "1250.00" |
| cash_account_id | integer | yes | Record id |
| remarks | string or null | no |  |

Example from API:
```json
{
  "amount": "20000.00",
  "cash_account_id": 1,
  "date": "2026-11-01"
}
```

**Response 201** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "id": 2,
  "number": "LON-0003",
  "loan_id": 1,
  "date": "2026-11-01",
  "amount": "20000.00",
  "cash_account_id": 1,
  "status": "posted"
}
```

### POST /api/v1/loans/{loan_id}/write-off
Write off an unrecoverable loan given (Administrator)

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| loan_id | path | integer | yes |  |

**Request body** (application/json, required)

| field | type | required | notes |
|---|---|---|---|
| date | string (date) | yes |  |
| account_id | integer | yes | Expense account, e.g. Bad Debts / Loan Write-off |
| reason | string | yes |  |

Example from API:
```json
{
  "account_id": 45,
  "date": "2026-12-31",
  "reason": "Person left the city"
}
```

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "id": 1,
  "number": "LON-0001",
  "direction": "given",
  "date": "2026-10-01",
  "party_id": 4,
  "party": {
    "id": 4,
    "code": "L0001",
    "name": "Kashif Mehmood"
  },
  "amount": "50000.00",
  "repaid": "20000.00",
  "written_off": "30000.00",
  "outstanding": "0.00",
  "expected_repayment_date": "2026-11-15",
  "is_overdue": true,
  "cash_account_id": 1,
  "status": "posted",
  "repayments": [
    {
      "id": 1,
      "number": "LON-0002",
      "date": "2026-11-01",
      "amount": "20000.00",
      "cash_account_id": 1
    }
  ],
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

