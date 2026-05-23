# SLA Logic

## SLA Targets

| Priority | Response / Resolution Target |
|---|---|
| Critical | 2 hours |
| High | 4 hours |
| Medium | 8 hours |
| Low | 48 hours (2 business days) |

---

## SLA Calculation

### When SLA starts
SLA clock starts at ticket creation time (`created_at`).

### Due date formula
```
sla.due_at = created_at + target_hours
```

### SLA Status States
| State | Condition |
|---|---|
| On Track | `current_time < due_at` AND `elapsed_pct < 75%` |
| At Risk | `current_time < due_at` AND `elapsed_pct >= 75%` |
| Breached | `current_time >= due_at` AND ticket not resolved |
| Resolved | Ticket status is Resolved or Closed |

### At-Risk Threshold
When 75% of SLA time has elapsed, status changes to "At Risk".

### Breach Detection
A background job should check SLA status every 5 minutes and:
1. Update `sla_records.status = 'Breached'`
2. Set `sla_records.breached_at = NOW()`
3. Insert activity log entry with `action_type = 'breached'`
4. Optionally trigger notifications to assigned engineer and manager

---

## Frontend Implementation

Located in `src/utils/sla.ts`:

```typescript
function calculateSLAStatus(sla: SLAInfo): SLAStatus {
  if (sla.status === 'Resolved') return 'Resolved';

  const now = Date.now();
  const due = new Date(sla.dueAt).getTime();
  const started = new Date(sla.startedAt).getTime();
  const total = due - started;
  const elapsed = now - started;
  const percentElapsed = (elapsed / total) * 100;

  if (now > due) return 'Breached';
  if (percentElapsed >= 75) return 'At Risk';
  return 'On Track';
}
```

The `SLATimer` component re-calculates status every 30 seconds.

---

## Root Cause Requirement

Root cause analysis field is displayed and required when:
- Priority = `High` OR `Critical`
- AND Risk = `High` OR `Very High`

This logic is in `src/utils/sla.ts`:
```typescript
function shouldShowRootCause(priority: Priority, risk: string): boolean {
  return (priority === 'High' && risk === 'High') || priority === 'Critical';
}
```

---

## Business Hours Consideration

The current implementation uses calendar hours (24/7).
For production, SLA calculation should exclude:
- Non-business hours (e.g., 6 PM - 8 AM)
- Public holidays
- Weekends

This requires a business calendar table and hours-aware duration calculation.

---

## SLA Escalation

Recommended escalation chain:
1. **At Risk** (75% elapsed): Notify assigned engineer
2. **Breached** (100% elapsed): Notify engineer + their manager + service desk manager
3. **Severely Breached** (200% elapsed): Escalate to IT Director

---

## Color Coding

| SLA Status | Color |
|---|---|
| On Track | Green |
| At Risk | Amber/Yellow |
| Breached | Red |
| Resolved | Gray |
