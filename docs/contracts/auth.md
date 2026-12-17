<!-- compact -->
# API contract: auth

Axios baseURL already ends with /api/v1. If a path below starts with /api/v1, drop that prefix in code.
Money and quantity are strings. Dates are YYYY-MM-DD. Backend is a stub (X-AISA-Stub: true).

## Module: auth

### POST /api/v1/auth/change-password
Change own password (stub: current_password `wrong` fails)

**Request body** (application/json, required)

| field | type | required | notes |
|---|---|---|---|
| current_password | string | yes |  |
| new_password | string | yes | At least 8 chars, a letter and a number |

Example from API:
```json
{
  "current_password": "secret123",
  "new_password": "newSecret456"
}
```

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "changed": true
}
```

### POST /api/v1/auth/login
Log in (stub: any username; password `wrong` → 401, `locked` → 423)

**Request body** (application/json, required)

| field | type | required | notes |
|---|---|---|---|
| username | string | yes | Username or email |
| password | string | yes | Stub: `wrong` → 401, `locked` → 423 |

Example from API:
```json
{
  "password": "secret123",
  "username": "devadmin"
}
```

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "access_token": "stub-token-not-a-real-jwt",
  "token_type": "bearer",
  "expires_in": 1800,
  "user": {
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
    }
  }
}
```

### POST /api/v1/auth/logout
Log out

**Response 204**

Successful Response

### GET /api/v1/auth/me
Current user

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
  }
}
```

