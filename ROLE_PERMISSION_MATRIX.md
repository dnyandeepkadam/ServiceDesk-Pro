# Role & Permission Matrix

## Roles

| Role | Code | Description |
|---|---|---|
| Employee | `employee` | End-user who submits and tracks tickets |
| Admin / IT Engineer | `admin` | IT staff who manages and resolves tickets |

---

## Permission Matrix

| Action | Employee | Admin |
|---|---|---|
| **Authentication** | | |
| Login | YES | YES |
| Logout | YES | YES |
| Reset own password | YES | YES |
| **Tickets - Read** | | |
| View own tickets | YES | YES |
| View ALL tickets | NO | YES |
| View ticket details | Own only | All |
| View internal comments | NO | YES |
| **Tickets - Create** | | |
| Create Service Request (SR) | YES | YES |
| Create Incident (IN) | YES | YES |
| Create Change Request (CR) | YES | YES |
| Create CR under SR (child) | YES | YES |
| **Tickets - Update** | | |
| Update own ticket description | YES (New only) | YES |
| Change ticket status | NO | YES |
| Assign ticket to engineer | NO | YES |
| Add public comment | YES | YES |
| Add internal note | NO | YES |
| Set resolution summary | NO | YES |
| Set root cause | NO | YES |
| Update SLA | NO | YES |
| **Tickets - Delete** | | |
| Delete ticket | NO | YES (superadmin) |
| **Dashboard** | | |
| View personal dashboard | YES (own stats) | YES (full) |
| View all KPIs | NO | YES |
| View engineer workload | NO | YES |
| View trend charts | NO | YES |
| **Reports** | | |
| Access reports page | NO | YES |
| Export reports | NO | YES |
| **User Management** | | |
| View users list | NO | YES |
| Create/deactivate users | NO | YES |
| Change user roles | NO | YES (superadmin) |

---

## Route Protection

| Route | Employee | Admin |
|---|---|---|
| `/login` | YES | YES |
| `/forgot-password` | YES | YES |
| `/dashboard` | YES | YES |
| `/tickets` | YES | YES |
| `/tickets/my` | YES | YES |
| `/tickets/new` | YES | YES |
| `/tickets/:id` | Own only | All |
| `/reports` | NO (redirect) | YES |
| `/admin` | NO (redirect) | YES |
| `/admin/users` | NO (redirect) | YES |

---

## Backend Authorization Notes

- All protected endpoints must verify JWT token
- Ticket ownership check: `created_by = auth.user.id`
- Role check: compare `auth.user.role` against required role
- Internal comments: filter `is_internal = false` for employee requests
- Admin users can see all tickets regardless of `assigned_to`
