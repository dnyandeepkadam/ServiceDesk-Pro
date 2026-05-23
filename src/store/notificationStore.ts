import { create } from 'zustand';
import { Notification } from '../types';

interface NotificationStore {
  notifications: Notification[];
  add: (n: Omit<Notification, 'id'>) => void;
  remove: (id: string) => void;
  clear: () => void;
}

let counter = 0;

export const useNotificationStore = create<NotificationStore>((set) => ({
  notifications: [],

  add: (n) => {
    const id = `notif-${++counter}`;
    const notification: Notification = { id, duration: 4000, ...n };
    set(state => ({ notifications: [...state.notifications, notification] }));

    if (notification.duration && notification.duration > 0) {
      setTimeout(() => {
        set(state => ({ notifications: state.notifications.filter(x => x.id !== id) }));
      }, notification.duration);
    }
  },

  remove: (id) => set(state => ({ notifications: state.notifications.filter(n => n.id !== id) })),

  clear: () => set({ notifications: [] }),
}));

export function notify(type: Notification['type'], title: string, message?: string): void {
  useNotificationStore.getState().add({ type, title, message });
}
