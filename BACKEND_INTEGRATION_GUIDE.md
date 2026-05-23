# Backend Integration Guide

This guide explains how to connect a real backend API to the ServiceDesk Pro frontend without modifying any UI components.

---

## Architecture Principle

The frontend enforces a strict layered architecture:

```
UI Components → Service Layer → Backend API
```

UI components NEVER directly call APIs or access data. They always go through service functions.

---

## Service Files to Replace

| File | Function | Current | Target |
|---|---|---|---|
| `src/services/authService.ts` | login, logout, getCurrentUser | localStorage mock | REST API |
| `src/services/ticketService.ts` | getTickets, createTicket, etc. | in-memory array | REST API |
| `src/services/dashboardService.ts` | getDashboardData | static JSON | REST API |
| `src/services/userService.ts` | getAllUsers, getEngineers | static JSON | REST API |

---

## Step-by-Step Integration

### Step 1: Set up environment variables

Create `.env.local`:
```env
VITE_API_BASE_URL=https://api.yourdomain.com/api/v1
```

### Step 2: Create an API client

Create `src/services/apiClient.ts`:
```typescript
import { getToken } from './authService';

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message ?? 'Request failed');
  }

  return response.json();
}
```

### Step 3: Replace authService.ts

```typescript
// Replace login() mock with:
export async function login(credentials: LoginCredentials): Promise<AuthUser> {
  const { token, user } = await apiRequest<{ token: string; user: AuthUser }>(
    '/auth/login',
    { method: 'POST', body: JSON.stringify(credentials) }
  );
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  return user;
}
```

### Step 4: Replace ticketService.ts

```typescript
// Replace getTickets() mock with:
export async function getTickets(filters, page, pageSize, sortField, sortDir) {
  const params = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
    sortField,
    sortDir,
    ...(filters.search ? { search: filters.search } : {}),
    // Add array params: filters.status?.forEach(s => params.append('status[]', s))
  });
  return apiRequest<PaginatedResponse<Ticket>>(`/tickets?${params}`);
}
```

### Step 5: Replace dashboardService.ts

```typescript
export async function getDashboardData(): Promise<DashboardData> {
  return apiRequest<{ data: DashboardData }>('/dashboard').then(r => r.data);
}
```

---

## React Query Cache Keys

The frontend uses TanStack Query with these cache keys:
- `['tickets', filters, page, pageSize, sortField, sortDir]`
- `['ticket', id]`
- `['my-tickets', userId]`
- `['dashboard']`
- `['engineers']`
- `['users']`

These are already set up for automatic cache invalidation on mutations.

---

## No UI Changes Required

After replacing service functions, these UI components work automatically:
- `DashboardPage` — reads from `getDashboardData()`
- `TicketsListPage` — reads from `getTickets()`
- `TicketDetailPage` — reads from `getTicketById()`, `updateTicket()`, `addComment()`
- `CreateTicketPage` — calls `createTicket()`
- `AdminPage` — reads from `getTickets()`, `updateTicket()`
- `UsersPage` — reads from `getAllUsers()`

---

## Authentication State

`useAuthStore` is a Zustand store with:
- `user: AuthUser | null`
- `isAuthenticated: boolean`
- `setUser(user)` — call after successful login
- `logout()` — call on logout

The store persists via `localStorage` and is initialized on app load by `authStore.initialize()`.

---

## Environment Variables Summary

See `ENVIRONMENT_VARIABLES.md` for the full list of required env vars.
