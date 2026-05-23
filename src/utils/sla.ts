import { Priority, SLAInfo, SLAStatus } from '../types';

const SLA_HOURS: Record<Priority, number> = {
  Critical: 2,
  High: 4,
  Medium: 8,
  Low: 48,
};

export function getSLATargetHours(priority: Priority): number {
  return SLA_HOURS[priority];
}

export function calculateSLAStatus(sla: SLAInfo): SLAStatus {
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

export function getSLARemainingMs(sla: SLAInfo): number {
  const now = Date.now();
  const due = new Date(sla.dueAt).getTime();
  return due - now;
}

export function formatSLATime(ms: number): string {
  if (ms <= 0) return 'Breached';
  const hours = Math.floor(ms / (1000 * 60 * 60));
  const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));

  if (hours > 24) {
    const days = Math.floor(hours / 24);
    const remainingHours = hours % 24;
    return `${days}d ${remainingHours}h`;
  }
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

export function getSLAStatusColor(status: SLAStatus): string {
  switch (status) {
    case 'On Track': return 'success';
    case 'At Risk': return 'warning';
    case 'Breached': return 'error';
    case 'Resolved': return 'accent';
    default: return 'secondary';
  }
}

export function shouldShowRootCause(priority: Priority, risk: string): boolean {
  return priority === 'High' && risk === 'High' || priority === 'Critical';
}
