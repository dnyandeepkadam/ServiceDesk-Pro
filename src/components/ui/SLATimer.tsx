import React, { useEffect, useState } from 'react';
import { Clock, AlertCircle } from 'lucide-react';
import { SLAInfo } from '../../types';
import { calculateSLAStatus, getSLARemainingMs, formatSLATime } from '../../utils/sla';
import { SLABadge } from './Badge';

interface SLATimerProps {
  sla: SLAInfo;
  compact?: boolean;
}

export function SLATimer({ sla, compact }: SLATimerProps) {
  const [remaining, setRemaining] = useState(() => getSLARemainingMs(sla));
  const [currentStatus, setCurrentStatus] = useState(() => calculateSLAStatus(sla));

  useEffect(() => {
    if (sla.status === 'Resolved') return;
    const interval = setInterval(() => {
      setRemaining(getSLARemainingMs(sla));
      setCurrentStatus(calculateSLAStatus(sla));
    }, 30000);
    return () => clearInterval(interval);
  }, [sla]);

  if (compact) {
    return <SLABadge status={currentStatus} />;
  }

  const isBreached = remaining <= 0;
  const progressPct = Math.max(0, Math.min(100, ((new Date(sla.dueAt).getTime() - new Date(sla.startedAt).getTime() - remaining) / (new Date(sla.dueAt).getTime() - new Date(sla.startedAt).getTime())) * 100));

  const barColor = isBreached ? 'bg-error-500' :
    currentStatus === 'At Risk' ? 'bg-warning-500' : 'bg-success-500';

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-sm font-medium text-secondary-700 dark:text-secondary-300">
          {isBreached ? <AlertCircle className="w-4 h-4 text-error-500" /> : <Clock className="w-4 h-4 text-secondary-400" />}
          <span>SLA {sla.priority} Priority</span>
        </div>
        <SLABadge status={currentStatus} />
      </div>
      <div className="w-full bg-secondary-200 dark:bg-secondary-700 rounded-full h-1.5">
        <div
          className={`h-1.5 rounded-full transition-all duration-500 ${barColor}`}
          style={{ width: `${Math.min(progressPct, 100)}%` }}
        />
      </div>
      <div className="flex items-center justify-between text-xs text-secondary-500 dark:text-secondary-400">
        <span>Target: {sla.targetHours}h</span>
        {sla.status !== 'Resolved' && (
          <span className={isBreached ? 'text-error-600 font-medium' : ''}>
            {isBreached ? `Breached by ${formatSLATime(Math.abs(remaining))}` : `${formatSLATime(remaining)} left`}
          </span>
        )}
        {sla.status === 'Resolved' && <span className="text-success-600">Resolved within SLA</span>}
      </div>
    </div>
  );
}
