# Frontend Architecture

## Design Principles

1. **Service Layer Isolation** — UI components never access data directly. All data flows through service files.
2. **Type Safety** — All data structures defined in `src/types/index.ts`
3. **Separation of Concerns** — Each layer has a single responsibility
4. **Backend-Ready** — Replacing service files connects the real backend with zero UI changes

---

## Directory Structure

```
src/
├── components/
│   └── ui/
│       ├── Badge.tsx          # Status, Priority, Type, SLA badges
│       ├── EmptyState.tsx     # Empty list states
│       ├── KPICard.tsx        # Dashboard KPI metric cards
│       ├── Modal.tsx          # Reusable dialog/modal
│       ├── Skeleton.tsx       # Loading skeleton components
│       ├── SLATimer.tsx       # Real-time SLA countdown
│       └── Toast.tsx          # Toast notification system
│
├── data/                      # Mock JSON data (replace with real API in production)
│   ├── tickets.json
│   ├── users.json
│   ├── categories.json
│   └── dashboard.json
│
├── layouts/
│   ├── AppLayout.tsx          # Main shell with sidebar + header
│   ├── Header.tsx             # Top navigation bar
│   └── Sidebar.tsx            # Left navigation sidebar
│
├── pages/
│   ├── auth/
│   │   ├── LoginPage.tsx
│   │   └── ForgotPasswordPage.tsx
│   ├── tickets/
│   │   ├── TicketsListPage.tsx    # Filterable/sortable ticket table
│   │   ├── MyTicketsPage.tsx      # Employee's own tickets
│   │   ├── TicketDetailPage.tsx   # Full ticket view with comments/SLA
│   │   └── CreateTicketPage.tsx   # Multi-step ticket creation form
│   ├── admin/
│   │   ├── AdminPage.tsx          # Admin dashboard + all tickets
│   │   └── UsersPage.tsx          # User management
│   ├── DashboardPage.tsx          # Analytics dashboard
│   └── ReportsPage.tsx            # Detailed reporting
│
├── services/                  # DATA ACCESS LAYER — Replace for backend integration
│   ├── authService.ts         # Authentication operations
│   ├── ticketService.ts       # Ticket CRUD + filtering
│   ├── dashboardService.ts    # Dashboard analytics
│   └── userService.ts         # User management
│
├── store/                     # Zustand client state
│   ├── authStore.ts           # Auth state (user, isAuthenticated)
│   ├── themeStore.ts          # Dark/light mode (persisted)
│   └── notificationStore.ts   # Toast notification queue
│
├── types/
│   └── index.ts               # All TypeScript interfaces and enums
│
└── utils/
    ├── format.ts              # Date/time/file size formatters
    ├── sla.ts                 # SLA calculation logic
    └── ticket.ts              # Ticket status/type color mappings
```

---

## Data Flow

```
User Interaction
      │
      ▼
React Component (page or UI component)
      │
      ▼
TanStack Query / useMutation
      │
      ▼
Service Function (ticketService.ts, etc.)
      │
      ├── [CURRENT] Read from in-memory mock data / JSON
      │
      └── [FUTURE] fetch() to REST API endpoint
            │
            ▼
          Backend API
```

---

## State Management

| State Type | Tool | Location |
|---|---|---|
| Server/async state | TanStack Query | `useQuery()` / `useMutation()` |
| Auth state | Zustand | `authStore.ts` |
| Theme preference | Zustand + persist | `themeStore.ts` |
| Toast notifications | Zustand | `notificationStore.ts` |
| Local UI state | `useState` | Component level |

---

## Routing Structure

```
/                      → redirect to /dashboard
/login                 → LoginPage (public)
/forgot-password       → ForgotPasswordPage (public)
/dashboard             → DashboardPage (protected)
/tickets               → TicketsListPage (protected)
/tickets/my            → MyTicketsPage (protected)
/tickets/new           → CreateTicketPage (protected)
/tickets/:id           → TicketDetailPage (protected)
/reports               → ReportsPage (admin only)
/admin                 → AdminPage (admin only)
/admin/users           → UsersPage (admin only)
```

---

## Component Reuse Strategy

- All badge types (Status, Priority, Type, SLA) are in `Badge.tsx`
- `EmptyState` is used whenever a list has no results
- `Modal` is a generic dialog wrapper used for edit/assign actions
- `KPICard` renders any KPI metric with trend indicator
- `SLATimer` reads `SLAInfo` and renders progress bar + countdown
- `ToastContainer` renders all active notifications from `notificationStore`
