<!-- compact -->
# API contract: users

Axios baseURL already ends with /api/v1. If a path below starts with /api/v1, drop that prefix in code.
Money and quantity are strings. Dates are YYYY-MM-DD. Backend is a stub (X-AISA-Stub: true).

## Module: users

### GET /api/v1/users
List User

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| page | query | integer | no | default: 1 |
| page_size | query | integer | no | default: 25 |
| search | query | string or null | no | Searches username, full_name |
| sort | query | string or null | no | Field name, `-` prefix for descending |

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "items": [
    {
      "id": 1,
      "username": "devadmin",
      "full_name": "Dev Admin",
      "role": "administrator",
      "is_active": true,
      "must_change_password": false,
      "privileges": {
        "max_discount_percent": "100.00",
        "can_sell_below_cost": true,
        "can_exceed_credit_limit": true,
        "can_backdate": true
      },
      "last_login_at": "2026-11-29T10:15:00+05:00",
      "version": 1,
      "created_at": "2026-11-29T10:15:00+05:00",
      "created_by": {
        "id": 1,
        "full_name": "Dev Admin"
      }
    }
  ],
  "total": 2,
  "page": 1,
  "page_size": 25
}
```

### POST /api/v1/users
Create User

**Request body** (application/json, required)

[table #1]
| field | type | required | notes |
|---|---|---|---|
| username | string | yes |  |
| full_name | string | yes |  |
| email | string or null | no |  |
| phone | string or null | no |  |
| role | string | yes | enum: "administrator", "operator" |
| password | string or null | no | Only on create; user must change it at login |
| privileges | object | no |  |
| privileges.max_discount_percent | string | no | pattern: ^\d{1,3}(\.\d{1,2})?$; default: "0.00"; Percentage as a string, e.g. "12.50" = 12.5% |
| privileges.can_sell_below_cost | boolean | no | default: false |
| privileges.can_exceed_credit_limit | boolean | no | default: false |
| privileges.can_backdate | boolean | no | default: false |

Example from API:
```json
{
  "full_name": "Hamza Iqbal",
  "password": "Temp12345",
  "phone": "0301-1234567",
  "privileges": {
    "can_backdate": false,
    "can_exceed_credit_limit": false,
    "can_sell_below_cost": false,
    "max_discount_percent": "5.00"
  },
  "role": "operator",
  "username": "operator2"
}
```

**Response 201** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "id": 1,
  "username": "devadmin",
  "full_name": "Dev Admin",
  "role": "administrator",
  "is_active": true,
  "must_change_password": false,
  "privileges": {
    "max_discount_percent": "100.00",
    "can_sell_below_cost": true,
    "can_exceed_credit_limit": true,
    "can_backdate": true
  },
  "last_login_at": "2026-11-29T10:15:00+05:00",
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

### GET /api/v1/users/{item_id}
Get User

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
  "username": "devadmin",
  "full_name": "Dev Admin",
  "role": "administrator",
  "is_active": true,
  "must_change_password": false,
  "privileges": {
    "max_discount_percent": "100.00",
    "can_sell_below_cost": true,
    "can_exceed_credit_limit": true,
    "can_backdate": true
  },
  "last_login_at": "2026-11-29T10:15:00+05:00",
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

### PUT /api/v1/users/{item_id}
Update User

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| item_id | path | integer | yes |  |

**Request body** (application/json, required)

[table #2]
| field | type | required | notes |
|---|---|---|---|
| username | string | yes |  |
| full_name | string | yes |  |
| email | string or null | no |  |
| phone | string or null | no |  |
| role | string | yes | enum: "administrator", "operator" |
| password | string or null | no | Only on create; user must change it at login |
| privileges | object | no |  |
| privileges.max_discount_percent | string | no | pattern: ^\d{1,3}(\.\d{1,2})?$; default: "0.00"; Percentage as a string, e.g. "12.50" = 12.5% |
| privileges.can_sell_below_cost | boolean | no | default: false |
| privileges.can_exceed_credit_limit | boolean | no | default: false |
| privileges.can_backdate | boolean | no | default: false |
| version | integer | yes | The `version` you received; mismatch → 409 STALE_VERSION |

Example from API:
```json
{
  "full_name": "Hamza Iqbal",
  "password": "Temp12345",
  "phone": "0301-1234567",
  "privileges": {
    "can_backdate": false,
    "can_exceed_credit_limit": false,
    "can_sell_below_cost": false,
    "max_discount_percent": "5.00"
  },
  "role": "operator",
  "username": "operator2"
}
```

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "id": 1,
  "username": "devadmin",
  "full_name": "Dev Admin",
  "role": "administrator",
  "is_active": true,
  "must_change_password": false,
  "privileges": {
    "max_discount_percent": "100.00",
    "can_sell_below_cost": true,
    "can_exceed_credit_limit": true,
    "can_backdate": true
  },
  "last_login_at": "2026-11-29T10:15:00+05:00",
  "version": 1,
  "created_at": "2026-11-29T10:15:00+05:00",
  "created_by": {
    "id": 1,
    "full_name": "Dev Admin"
  }
}
```

### POST /api/v1/users/{item_id}/activate
Activate User

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| item_id | path | integer | yes |  |

**Response 200** (application/json)

(no fields; type: object)

### POST /api/v1/users/{item_id}/deactivate
Deactivate User

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| item_id | path | integer | yes |  |

**Response 200** (application/json)

(no fields; type: object)

### POST /api/v1/users/{user_id}/reset-password
Reset a user's password

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| user_id | path | integer | yes |  |

**Request body** (application/json, required)

| field | type | required | notes |
|---|---|---|---|
| new_password | string | yes |  |

Example from API:
```json
{
  "new_password": "Reset1234"
}
```

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "user_id": 2,
  "must_change_password": true
}
```

