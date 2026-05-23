# API Requirements

This document defines all expected API endpoints for the ServiceDesk Pro backend.
All endpoints return `application/json`. Authentication via `Authorization: Bearer <token>` header.

---

## Base URL

```
https://api.yourdomain.com/api/v1
```

---

## Authentication

### POST /auth/login
**Body:** `{ email: string, password: string }`  
**Response:** `{ token: string, refreshToken: string, user: AuthUser }`

### POST /auth/logout
**Headers:** Authorization: Bearer token  
**Response:** `{ success: true }`

### GET /auth/me
**Headers:** Authorization: Bearer token  
**Response:** `{ user: AuthUser }`

### POST /auth/refresh
**Body:** `{ refreshToken: string }`  
**Response:** `{ token: string }`

### POST /auth/forgot-password
**Body:** `{ email: string }`  
**Response:** `{ success: true }` (always 200 for security)

### POST /auth/reset-password
**Body:** `{ token: string, password: string }`  
**Response:** `{ success: true }`

---

## Tickets

### GET /tickets
**Query params:**
- `type[]` — SR | CR | IN
- `status[]` — New | Assigned | In Progress | Pending | Rejected | Resolved | Closed
- `priority[]` — Critical | High | Medium | Low
- `category[]` — category name strings
- `assignedTo[]` — user IDs
- `search` — full-text search string
- `dateFrom` — ISO date string
- `dateTo` — ISO date string
- `page` — integer (default 1)
- `pageSize` — integer (default 10)
- `sortField` — field name
- `sortDir` — asc | desc

**Response:**
```json
{
  "data": [Ticket],
  "total": 247,
  "page": 1,
  "pageSize": 10,
  "totalPages": 25
}
```

### GET /tickets/my
**Headers:** Authorization  
**Response:** `{ data: [Ticket] }` — only tickets created by authenticated user

### GET /tickets/:id
**Response:** `{ data: Ticket }`

### POST /tickets
**Body:**
```json
{
  "type": "SR",
  "title": "string",
  "description": "string",
  "category": "string",
  "subcategory": "string",
  "priority": "Medium",
  "impact": "Individual",
  "urgency": "Medium",
  "risk": "Low",
  "rootCause": "string | null",
  "department": "string",
  "location": "string",
  "parentTicketId": "string | null"
}
```
**Response:** `{ data: Ticket }`

**Backend must:**
- Generate atomic sequential ticket ID (SR-XXXX / CR-XXX / IN-XXX)
- Calculate SLA due date based on priority
- Set `status = "New"` and `createdAt` automatically
- Update parent ticket's `childTicketIds` array if parentTicketId provided

### PATCH /tickets/:id
**Body (partial):**
```json
{
  "status": "In Progress",
  "assignedTo": "user-id",
  "priority": "High",
  "resolutionSummary": "string",
  "rootCause": "string"
}
```
**Response:** `{ data: Ticket }`

### DELETE /tickets/:id
Admin only.  
**Response:** `{ success: true }`

---

## Comments

### GET /tickets/:id/comments
**Response:** `{ data: [Comment] }`

### POST /tickets/:id/comments
**Body:** `{ content: string, isInternal: boolean }`  
**Response:** `{ data: Comment }`

---

## Attachments

### POST /tickets/:id/attachments
**Body:** `FormData` with file field `attachment`  
**Response:** `{ data: Attachment }`

### DELETE /tickets/:ticketId/attachments/:attachmentId
**Response:** `{ success: true }`

---

## Users

### GET /users
Admin only.  
**Response:** `{ data: [User] }`

### GET /users/engineers
**Response:** `{ data: [User] }` — only admin/engineer role users

### GET /users/:id
**Response:** `{ data: User }`

### PATCH /users/:id
**Body (partial):** `{ title, phone, location, department }`  
**Response:** `{ data: User }`

---

## Dashboard

### GET /dashboard
Admin only.  
**Response:** `{ data: DashboardData }`

### GET /dashboard/kpis
**Response:** `{ data: KPIs }`

### GET /dashboard/trends
**Query:** `?days=7`  
**Response:** `{ data: TicketTrend[] }`

### GET /dashboard/workload
**Response:** `{ data: EngineerWorkload[] }`

### GET /dashboard/activity
**Query:** `?limit=10`  
**Response:** `{ data: RecentActivity[] }`

---

## Error Responses

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable message",
    "details": {}
  }
}
```

**HTTP Status codes:**
- 400 — Bad Request / Validation Error
- 401 — Unauthorized
- 403 — Forbidden
- 404 — Not Found
- 409 — Conflict (duplicate, etc.)
- 422 — Unprocessable Entity
- 500 — Internal Server Error
