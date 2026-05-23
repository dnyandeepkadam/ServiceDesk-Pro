# Authentication Flow

## Current Implementation (Frontend-Only / Mock)

The current frontend uses mock authentication stored in `localStorage`.

### Login Flow
1. User submits email + password on `/login`
2. `authService.login()` checks credentials against `data/users.json`
3. On success: mock JWT token stored in `localStorage`, user object cached
4. User redirected to `/dashboard`
5. `useAuthStore` (Zustand) holds authenticated state in memory

### Session Persistence
- `authStore.initialize()` is called in `App.tsx` `useEffect`
- It reads token + user from `localStorage`
- If valid, restores authentication state without re-login

### Logout
1. `authService.logout()` clears `localStorage`
2. `useAuthStore.logout()` clears in-memory state
3. User redirected to `/login`

---

## Backend Implementation (Recommended)

### Technology
- JWT (JSON Web Tokens) — access token + refresh token
- `access_token` expiry: 1 hour
- `refresh_token` expiry: 7 days
- Store tokens in `httpOnly` cookies (recommended) or `localStorage`

### Login Flow
```
Client                          Server
  |                               |
  |-- POST /auth/login ---------->|
  |   { email, password }         |
  |                               |-- Verify credentials
  |                               |-- Hash password check (bcrypt)
  |                               |-- Generate JWT tokens
  |<-- 200 { token, refreshToken, user }
  |                               |
  |-- Store token (localStorage)  |
  |-- Navigate to /dashboard      |
```

### Protected Request Flow
```
Client                          Server
  |                               |
  |-- GET /api/tickets ---------->|
  |   Authorization: Bearer token |
  |                               |-- Verify JWT signature
  |                               |-- Check expiry
  |                               |-- Extract userId from payload
  |<-- 200 { data: [...] }        |
```

### Token Refresh Flow
```
Client                          Server
  |                               |
  |-- GET /api/tickets ---------->|
  |   (expired token)             |
  |<-- 401 Unauthorized           |
  |                               |
  |-- POST /auth/refresh -------->|
  |   { refreshToken }            |
  |                               |-- Verify refresh token
  |<-- 200 { token }              |
  |                               |
  |-- Retry original request      |
```

### JWT Payload Structure
```json
{
  "sub": "user-uuid",
  "email": "user@company.com",
  "role": "admin",
  "iat": 1716300000,
  "exp": 1716303600
}
```

---

## Frontend Integration Points

In `src/services/authService.ts`, replace mock logic with:
```typescript
// Replace mock login with:
const response = await fetch('/api/v1/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(credentials)
});
const { token, user } = await response.json();
localStorage.setItem('itsm_auth_token', token);
```

The `getToken()` utility is already used across all service files to attach `Authorization` headers.

---

## Password Security Requirements

- Minimum 8 characters
- bcrypt hashing (cost factor 12+)
- Password reset tokens: random 32-byte hex, 1-hour expiry
- Account lockout after 5 failed attempts (15-minute lockout)
- MFA support recommended for admin accounts
