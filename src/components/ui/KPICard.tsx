import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { KPIData } from '../../types';
import { Skeleton } from './Skeleton';

interface KPICardProps {
  data: KPIData;
  icon: React.ReactNode;
  color?: string;
  isLoading?: boolean;
}

export function KPICard({ data, icon, color = 'primary', isLoading }: KPICardProps) {
  if (isLoading) return <div className="card p-5"><Skeleton className="h-24 w-full" /></div>;

  const isIncrease = data.changeType === 'increase';
  const isPositive = (color === 'success' || ['resolvedToday', 'customerSatisfaction'].includes(color))
    ? isIncrease
    : !isIncrease;

  return (
    <div className="card p-5 hover:shadow-card-hover transition-shadow duration-200">
      <div className="flex items-center justify-between mb-3">
        <div className={`p-2.5 rounded-lg bg-${color}-50 dark:bg-${color}-900/20`}>
          <div className={`text-${color}-600 dark:text-${color}-400`}>{icon}</div>
        </div>
        <div className={`flex items-center gap-1 text-xs font-medium ${isPositive ? 'text-success-600 dark:text-success-400' : 'text-error-600 dark:text-error-400'}`}>
          {isIncrease ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
          <span>{data.change}{data.unit ? data.unit : '%'}</span>
        </div>
      </div>
      <div>
        <div className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">
          {typeof data.value === 'number' && data.value % 1 !== 0
            ? data.value.toFixed(1)
            : data.value}
          {data.unit && <span className="text-sm font-normal text-secondary-500 ml-0.5">{data.unit}</span>}
        </div>
        <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-0.5">{data.label}</p>
      </div>
    </div>
  );
}
