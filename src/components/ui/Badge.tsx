import React from 'react';
import { TicketType, TicketStatus, Priority, SLAStatus } from '../../types';
import { PRIORITY_COLORS, STATUS_COLORS, TYPE_COLORS } from '../../utils/ticket';

interface BadgeProps {
  children: React.ReactNode;
  className?: string;
  dot?: boolean;
}

export function Badge({ children, className = '', dot }: BadgeProps) {
  return (
    <span className={`badge ${className}`}>
      {dot && <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70" />}
      {children}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  return <Badge className={PRIORITY_COLORS[priority]}>{priority}</Badge>;
}

export function StatusBadge({ status }: { status: TicketStatus }) {
  return <Badge className={STATUS_COLORS[status]} dot>{status}</Badge>;
}

export function TypeBadge({ type }: { type: TicketType }) {
  const labels: Record<TicketType, string> = { SR: 'SR', CR: 'CR', IN: 'INC' };
  return <Badge className={`${TYPE_COLORS[type]} font-mono text-xs`}>{labels[type]}</Badge>;
}

const SLA_COLORS: Record<SLAStatus, string> = {
  'On Track': 'bg-success-100 text-success-800 dark:bg-success-900/30 dark:text-success-400',
  'At Risk': 'bg-warning-100 text-warning-800 dark:bg-warning-900/30 dark:text-warning-400',
  'Breached': 'bg-error-100 text-error-800 dark:bg-error-900/30 dark:text-error-400',
  'Resolved': 'bg-secondary-100 text-secondary-600 dark:bg-secondary-700 dark:text-secondary-300',
};

export function SLABadge({ status }: { status: SLAStatus }) {
  return <Badge className={SLA_COLORS[status]} dot>{status}</Badge>;
}
