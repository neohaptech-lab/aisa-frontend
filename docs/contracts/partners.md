<!-- compact -->
# API contract: partners

Axios baseURL already ends with /api/v1. If a path below starts with /api/v1, drop that prefix in code.
Money and quantity are strings. Dates are YYYY-MM-DD. Backend is a stub (X-AISA-Stub: true).

## Module: partners

### GET /api/v1/partners
List partners

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| page | query | integer | no | default: 1 |
| page_size | query | integer | no | default: 25 |
| search | query | string or null | no | Searches name and phone |
| is_active | query | boolean or null | no |  |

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
| items[].name | string | yes |  |
| items[].cnic | string or null | yes |  |
| items[].phone | string or null | yes |  |
| items[].address | string or null | yes |  |
| items[].share_percent | string | yes | Share in force today |
| items[].capital_account | object | yes | Small embedded object next to an `_id` field. |
| items[].capital_account.id | integer | yes |  |
| items[].capital_account.code | string | yes |  |
| items[].capital_account.name | string | yes |  |
| items[].drawings_account | object | yes | Small embedded object next to an `_id` field. |
| items[].drawings_account.id | integer | yes |  |
| items[].drawings_account.code | string | yes |  |
| items[].drawings_account.name | string | yes |  |
| items[].is_active | boolean | yes |  |
| total | integer | yes |  |
| page | integer | yes |  |
| page_size | integer | yes |  |

### POST /api/v1/partners
Add partner (capital and drawings accounts are created)

**Request body** (application/json, required)

| field | type | required | notes |
|---|---|---|---|
| name | string | yes |  |
| cnic | string or null | no | pattern: ^\d{5}-\d{7}-\d$ |
| phone | string or null | no |  |
| address | string or null | no |  |
| share_percent | string | yes | pattern: ^\d{1,3}(\.\d{1,2})?$; Share from today. Total of active partners may not go above 100.00 |

Example from API:
```json
{
  "address": "Lahore",
  "cnic": "35202-1234567-1",
  "name": "Imran Aslam",
  "phone": "0300-2222222",
  "share_percent": "40.00"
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
| name | string | yes |  |
| cnic | string or null | yes |  |
| phone | string or null | yes |  |
| address | string or null | yes |  |
| share_percent | string | yes | Share in force today |
| capital_account | object | yes | Small embedded object next to an `_id` field. |
| capital_account.id | integer | yes |  |
| capital_account.code | string | yes |  |
| capital_account.name | string | yes |  |
| drawings_account | object | yes | Small embedded object next to an `_id` field. |
| drawings_account.id | integer | yes |  |
| drawings_account.code | string | yes |  |
| drawings_account.name | string | yes |  |
| is_active | boolean | yes |  |

### GET /api/v1/partners/{partner_id}
Get partner

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| partner_id | path | integer | yes |  |

**Response 200** (application/json)

(same fields as table #2)

### PUT /api/v1/partners/{partner_id}
Update partner

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| partner_id | path | integer | yes |  |

**Request body** (application/json, required)

| field | type | required | notes |
|---|---|---|---|
| name | string | yes |  |
| cnic | string or null | no | pattern: ^\d{5}-\d{7}-\d$ |
| phone | string or null | no |  |
| address | string or null | no |  |
| share_percent | string | yes | pattern: ^\d{1,3}(\.\d{1,2})?$; Share from today. Total of active partners may not go above 100.00 |
| version | integer | yes | The `version` you received; mismatch → 409 STALE_VERSION |

Example from API:
```json
{
  "address": "Lahore",
  "cnic": "35202-1234567-1",
  "name": "Imran Aslam",
  "phone": "0300-2222222",
  "share_percent": "40.00",
  "version": 1
}
```

**Response 200** (application/json)

(same fields as table #2)

### POST /api/v1/partners/{partner_id}/activate
Activate partner

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| partner_id | path | integer | yes |  |

**Response 200** (application/json)

(same fields as table #2)

### POST /api/v1/partners/{partner_id}/deactivate
Deactivate partner (share must be 0 first)

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| partner_id | path | integer | yes |  |

**Response 200** (application/json)

(same fields as table #2)

### GET /api/v1/partners/ratio-history
Sharing ratio history (newest first)

**Response 200** (application/json)

| field | type | required | notes |
|---|---|---|---|
| [].effective_date | string (date) | yes |  |
| [].shares | array of object | yes |  |
| [].shares[].partner_id | integer | yes |  |
| [].shares[].share_percent | string | yes |  |

### POST /api/v1/partners/ratios
Change sharing ratios from a date (must total 100%)

**Request body** (application/json, required)

| field | type | required | notes |
|---|---|---|---|
| effective_date | string (date) | yes |  |
| shares | array of object | yes | Must total 100.00. Active partners left out get 0 from this date |
| shares[].partner_id | integer | yes | Record id |
| shares[].share_percent | string | yes | pattern: ^\d{1,3}(\.\d{1,2})?$; Percentage as a string, e.g. "12.50" = 12.5% |

Example from API:
```json
{
  "effective_date": "2027-01-01",
  "shares": [
    {
      "partner_id": 1,
      "share_percent": "50.00"
    },
    {
      "partner_id": 2,
      "share_percent": "50.00"
    }
  ]
}
```

**Response 200** (application/json)

| field | type | required | notes |
|---|---|---|---|
| effective_date | string (date) | yes |  |
| shares | array of object | yes |  |
| shares[].partner_id | integer | yes |  |
| shares[].share_percent | string | yes |  |

