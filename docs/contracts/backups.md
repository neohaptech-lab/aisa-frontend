<!-- compact -->
# API contract: backups

Axios baseURL already ends with /api/v1. If a path below starts with /api/v1, drop that prefix in code.
Money and quantity are strings. Dates are YYYY-MM-DD. Backend is a stub (X-AISA-Stub: true).

## Module: backups

### GET /api/v1/backups
List Backup

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| page | query | integer | no | default: 1 |
| page_size | query | integer | no | default: 25 |
| search | query | string or null | no | Searches file_name |
| sort | query | string or null | no | Field name, `-` prefix for descending |

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "items": [
    {
      "id": 1,
      "file_name": "ALNOOR_2026-11-29_0200_auto.dump",
      "kind": "auto",
      "size_bytes": 5242880,
      "created_at": "2026-11-29T10:15:00+05:00",
      "status": "ok"
    }
  ],
  "total": 2,
  "page": 1,
  "page_size": 25
}
```

### POST /api/v1/backups
Create Backup

**Request body** (application/json, required)

| field | type | required | notes |
|---|---|---|---|
| remarks | string or null | no |  |

Example from API:
```json
{
  "remarks": "Before stock count"
}
```

**Response 201** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "id": 1,
  "file_name": "ALNOOR_2026-11-29_0200_auto.dump",
  "kind": "auto",
  "size_bytes": 5242880,
  "created_at": "2026-11-29T10:15:00+05:00",
  "status": "ok"
}
```

### POST /api/v1/backups/{backup_id}/restore
Restore a backup (needs confirm: true)

**Parameters**

| name | in | type | required | notes |
|---|---|---|---|---|
| backup_id | path | integer | yes |  |

**Request body** (application/json, required)

| field | type | required | notes |
|---|---|---|---|
| confirm | boolean | yes | Must be true |

Example from API:
```json
{
  "confirm": true
}
```

**Response 200** (application/json)

(no fields; type: object)

Example from API:
```json
{
  "backup_id": 1,
  "status": "restored"
}
```

### GET /api/v1/backups/{item_id}
Get Backup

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
  "file_name": "ALNOOR_2026-11-29_0200_auto.dump",
  "kind": "auto",
  "size_bytes": 5242880,
  "created_at": "2026-11-29T10:15:00+05:00",
  "status": "ok"
}
```

