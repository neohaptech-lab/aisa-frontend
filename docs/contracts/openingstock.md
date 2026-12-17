<!-- compact -->
# API contract: opening-stock

Axios baseURL already ends with /api/v1. If a path below starts with /api/v1, drop that prefix in code.
Money and quantity are strings. Dates are YYYY-MM-DD. Backend is a stub (X-AISA-Stub: true).

## Module: opening-stock

### GET /api/v1/opening-stock
Get opening stock

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "as_on": "2026-07-01",
  "lines": [
    {
      "item_id": 17,
      "item": {
        "id": 17,
        "code": "DT017",
        "name": "Dining Table 6-Seater (Sheesham)"
      },
      "quantity": "3.00",
      "unit_cost": "53000.00",
      "value": "159000.00"
    }
  ],
  "total_value": "159000.00",
  "status": "draft",
  "version": 1
}
```

### PUT /api/v1/opening-stock
Update opening stock

**Request body** (application/json, required)

| field | type | required | notes |
|---|---|---|---|
| as_on | string (date) | yes |  |
| lines | array of object | yes |  |
| lines[].item_id | integer | yes | Record id |
| lines[].quantity | string | yes | pattern: ^\d{1,10}(\.\d{1,2})?$; Quantity as a string with up to 2 decimals, e.g. "3.00" |
| lines[].unit_cost | string | yes | pattern: ^-?\d{1,12}(\.\d{1,2})?$; Money as a string with up to 2 decimals, e.g. "1250.00" |
| version | integer | yes | The `version` you received; mismatch → 409 STALE_VERSION |

Example from API:
```json
{
  "as_on": "2026-07-01",
  "lines": [
    {
      "item_id": 17,
      "quantity": "3.00",
      "unit_cost": "53000.00"
    }
  ],
  "version": 1
}
```

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "as_on": "2026-07-01",
  "lines": [
    {
      "item_id": 17,
      "item": {
        "id": 17,
        "code": "DT017",
        "name": "Dining Table 6-Seater (Sheesham)"
      },
      "quantity": "3.00",
      "unit_cost": "53000.00",
      "value": "159000.00"
    }
  ],
  "total_value": "159000.00",
  "status": "draft",
  "version": 1
}
```

### POST /api/v1/opening-stock/post
Post opening stock to Inventory vs Opening Balance Equity

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "as_on": "2026-07-01",
  "lines": [
    {
      "item_id": 17,
      "item": {
        "id": 17,
        "code": "DT017",
        "name": "Dining Table 6-Seater (Sheesham)"
      },
      "quantity": "3.00",
      "unit_cost": "53000.00",
      "value": "159000.00"
    }
  ],
  "total_value": "159000.00",
  "status": "posted",
  "version": 1
}
```

