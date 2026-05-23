import { Priority, TicketStatus, TicketType, Impact, Urgency, Risk } from '../types';

export const PRIORITY_COLORS: Record<Priority, string> = {
  Critical: 'bg-red-900 text-red-100',
  High: 'bg-error-100 text-error-800 dark:bg-error-900/30 dark:text-error-400',
  Medium: 'bg-warning-100 text-warning-800 dark:bg-warning-900/30 dark:text-warning-400',
  Low: 'bg-success-100 text-success-800 dark:bg-success-900/30 dark:text-success-400',
};

export const STATUS_COLORS: Record<TicketStatus, string> = {
  'New': 'bg-secondary-100 text-secondary-700 dark:bg-secondary-700 dark:text-secondary-200',
  'Assigned': 'bg-primary-100 text-primary-800 dark:bg-primary-900/30 dark:text-primary-400',
  'In Progress': 'bg-warning-100 text-warning-800 dark:bg-warning-900/30 dark:text-warning-400',
  'Pending': 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
  'Rejected': 'bg-error-100 text-error-800 dark:bg-error-900/30 dark:text-error-400',
  'Resolved': 'bg-success-100 text-success-800 dark:bg-success-900/30 dark:text-success-400',
  'Closed': 'bg-secondary-200 text-secondary-600 dark:bg-secondary-600 dark:text-secondary-300',
};

export const TYPE_COLORS: Record<TicketType, string> = {
  SR: 'bg-primary-100 text-primary-800 dark:bg-primary-900/30 dark:text-primary-400',
  CR: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
  IN: 'bg-error-100 text-error-800 dark:bg-error-900/30 dark:text-error-400',
};

export const STATUS_FLOW: Record<TicketStatus, TicketStatus[]> = {
  'New': ['Assigned', 'Rejected'],
  'Assigned': ['In Progress', 'Pending', 'Rejected'],
  'In Progress': ['Pending', 'Resolved', 'Rejected'],
  'Pending': ['In Progress', 'Resolved', 'Rejected'],
  'Rejected': [],
  'Resolved': ['Closed', 'In Progress'],
  'Closed': [],
};

export const ALL_STATUSES: TicketStatus[] = ['New', 'Assigned', 'In Progress', 'Pending', 'Rejected', 'Resolved', 'Closed'];
export const ALL_PRIORITIES: Priority[] = ['Critical', 'High', 'Medium', 'Low'];
export const ALL_TYPES: TicketType[] = ['SR', 'CR', 'IN'];
export const ALL_IMPACTS: Impact[] = ['Organization-Wide', 'Department', 'Team', 'Individual'];
export const ALL_URGENCIES: Urgency[] = ['Immediate', 'High', 'Medium', 'Low'];
export const ALL_RISKS: Risk[] = ['Very High', 'High', 'Medium', 'Low'];

export function getTicketTypeLabel(type: TicketType): string {
  switch (type) {
    case 'SR': return 'Service Request';
    case 'CR': return 'Change Request';
    case 'IN': return 'Incident';
  }
}

export function isTicketOpen(status: TicketStatus): boolean {
  return !['Resolved', 'Closed', 'Rejected'].includes(status);
}
