import React from 'react';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';
import { useNotificationStore } from '../../store/notificationStore';
import { Notification } from '../../types';

const ICONS: Record<Notification['type'], React.ReactNode> = {
  success: <CheckCircle className="w-5 h-5 text-success-500" />,
  error: <XCircle className="w-5 h-5 text-error-500" />,
  warning: <AlertTriangle className="w-5 h-5 text-warning-500" />,
  info: <Info className="w-5 h-5 text-primary-500" />,
};

const BG: Record<Notification['type'], string> = {
  success: 'border-l-4 border-success-500',
  error: 'border-l-4 border-error-500',
  warning: 'border-l-4 border-warning-500',
  info: 'border-l-4 border-primary-500',
};

export function ToastContainer() {
  const { notifications, remove } = useNotificationStore();

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {notifications.map(n => (
        <div
          key={n.id}
          className={`card pointer-events-auto flex items-start gap-3 p-4 shadow-lg animate-fade-in ${BG[n.type]}`}
        >
          <div className="flex-shrink-0 mt-0.5">{ICONS[n.type]}</div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-secondary-900 dark:text-secondary-100">{n.title}</p>
            {n.message && <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-0.5">{n.message}</p>}
          </div>
          <button
            onClick={() => remove(n.id)}
            className="flex-shrink-0 text-secondary-400 hover:text-secondary-600 dark:hover:text-secondary-200 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
