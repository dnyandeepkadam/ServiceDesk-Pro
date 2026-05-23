# ServiceDesk Pro — Enterprise IT Service Management

A production-ready enterprise ITSM frontend application built with React, TypeScript, Tailwind CSS, and Recharts.

## Overview

ServiceDesk Pro is a modern IT Service Management platform inspired by ServiceNow, Jira Service Management, and Freshservice. It supports Service Requests (SR), Incidents (IN), and Change Requests (CR) with SLA tracking, role-based access control, and rich analytics dashboards.

## Features

- **Login System** — Email/password authentication with demo credentials
- **Two Roles** — Admin (IT Engineer) and Employee views
- **Ticket Management** — Create, view, update, and track SR/CR/IN tickets
- **SLA Tracking** — Real-time SLA timers with breach indicators
- **Dashboard Analytics** — KPIs, trend charts, category distributions, engineer workload
- **Admin Panel** — Full ticket management, assignment, and reporting
- **Dark Mode** — Full dark/light theme support
- **Responsive Design** — Mobile-first, works on all screen sizes

## Tech Stack

| Technology | Purpose |
|---|---|
| React 18 | UI framework |
| TypeScript | Type safety |
| Tailwind CSS | Styling |
| React Router v6 | Client-side routing |
| TanStack Query v5 | Server state management |
| Zustand | Client state management |
| Recharts | Data visualization |
| Lucide React | Icons |
| date-fns | Date utilities |

## Demo Credentials

| Role | Email | Password |
|---|---|---|
| Admin / IT Engineer | sarah.mitchell@company.com | admin123 |
| Employee | alice.johnson@company.com | employee123 |

## Quick Start

```bash
npm install
npm run dev
```

## Project Structure

```
src/
├── components/
│   └── ui/             # Reusable UI components (Badge, Modal, Toast, etc.)
├── data/               # Mock JSON data files
│   ├── tickets.json
│   ├── users.json
│   ├── categories.json
│   └── dashboard.json
├── hooks/              # Custom React hooks (reserved for future use)
├── layouts/            # App shell components (AppLayout, Sidebar, Header)
├── pages/
│   ├── auth/           # Login, ForgotPassword
│   ├── tickets/        # TicketsList, TicketDetail, CreateTicket, MyTickets
│   ├── admin/          # AdminPanel, UsersPage
│   ├── DashboardPage
│   └── ReportsPage
├── services/           # Data access layer (replace with API calls for backend)
│   ├── authService.ts
│   ├── ticketService.ts
│   ├── dashboardService.ts
│   └── userService.ts
├── store/              # Zustand stores
│   ├── authStore.ts
│   ├── themeStore.ts
│   └── notificationStore.ts
├── types/              # TypeScript type definitions
│   └── index.ts
└── utils/              # Pure utility functions
    ├── format.ts
    ├── sla.ts
    └── ticket.ts
```

## Backend Integration

When backend is ready, only files in `src/services/` need to be modified. All UI components access data exclusively through service functions. See `BACKEND_INTEGRATION_GUIDE.md` for details.

## Documentation

| File | Description |
|---|---|
| `README.md` | This file |
| `FRONTEND_ARCHITECTURE.md` | Frontend architecture details |
| `API_REQUIREMENTS.md` | Expected backend API contracts |
| `DATABASE_SCHEMA_SUGGESTION.md` | Suggested database schema |
| `AUTH_FLOW.md` | Authentication flow documentation |
| `ROLE_PERMISSION_MATRIX.md` | Role-based access control matrix |
| `SLA_LOGIC.md` | SLA calculation and logic |
| `DEPLOYMENT_GUIDE.md` | Deployment instructions |
| `ENVIRONMENT_VARIABLES.md` | Environment variable reference |
| `BACKEND_INTEGRATION_GUIDE.md` | Step-by-step backend integration guide |
