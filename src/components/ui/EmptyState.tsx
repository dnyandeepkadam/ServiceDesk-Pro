import React from 'react';
import { Inbox } from 'lucide-react';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="w-16 h-16 bg-secondary-100 dark:bg-secondary-700 rounded-full flex items-center justify-center mb-4">
        {icon ?? <Inbox className="w-8 h-8 text-secondary-400" />}
      </div>
      <h3 className="text-base font-semibold text-secondary-800 dark:text-secondary-200 mb-1">{title}</h3>
      {description && <p className="text-sm text-secondary-500 dark:text-secondary-400 max-w-sm">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
