<!-- compact -->
# API contract: categories

Axios baseURL already ends with /api/v1. If a path below starts with /api/v1, drop that prefix in code.
Money and quantity are strings. Dates are YYYY-MM-DD. Backend is a stub (X-AISA-Stub: true).

## Module: categories

### GET /api/v1/categories
List Category

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| page | query | integer | no | default: 1 |
| page_size | query | integer | no | default: 25 |
| search | query | string or null | no | Searches name, prefix |
| sort | query | string or null | no | Field name, `-` prefix for descending |

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "items": [
    {
      "id": 1,
      "name": "Dining Tables",
      "prefix": "DT",
      "is_active": true,
      "version": 1,
      "created_at": "2026-11-29T10:15:00+05:00",
      "created_by": {
        "id": 1,
        "full_name": "Dev Admin"
      }
    }
  ],
  "total": 3,
  "page": 1,
  "page_size": 25
}
```

### POST /api/v1/categories
Create Category

**Request body** (application/json, required)

| field | type | required | notes |
|---|---|---|---|
| name | string | yes |  |
| prefix | string | yes | Used in item codes, e.g. SF012 |
| parent_id | integer or null | no | Record id |

Example from API:
```json
{
  "name": "Sofas",
  "prefix": "SF"
}
```

**Response 201** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "id": 1,
  "name": "Dining Tables",
  "prefix": "DT",
  "is_active": true,
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

### GET /api/v1/categories/{item_id}
Get Category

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
  "name": "Dining Tables",
  "prefix": "DT",
  "is_active": true,
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

### PUT /api/v1/categories/{item_id}
Update Category

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| item_id | path | integer | yes |  |

**Request body** (application/json, required)

| field | type | required | notes |
|---|---|---|---|
| name | string | yes |  |
| prefix | string | yes | Used in item codes, e.g. SF012 |
| parent_id | integer or null | no | Record id |
| version | integer | yes | The `version` you received; mismatch → 409 STALE_VERSION |

Example from API:
```json
{
  "name": "Sofas",
  "prefix": "SF"
}
```

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "id": 1,
  "name": "Dining Tables",
  "prefix": "DT",
  "is_active": true,
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

### POST /api/v1/categories/{item_id}/activate
Activate Category

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| item_id | path | integer | yes |  |

**Response 200** (application/json)

(no fields; type: object)

### POST /api/v1/categories/{item_id}/deactivate
Deactivate Category

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| item_id | path | integer | yes |  |

**Response 200** (application/json)

(no fields; type: object)

