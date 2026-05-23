import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ThemeStore {
  isDark: boolean;
  toggle: () => void;
  setDark: (dark: boolean) => void;
}

export const useThemeStore = create<ThemeStore>()(
  persist(
    (set) => ({
      isDark: false,
      toggle: () => set(state => {
        const next = !state.isDark;
        document.documentElement.classList.toggle('dark', next);
        return { isDark: next };
      }),
      setDark: (dark: boolean) => {
        document.documentElement.classList.toggle('dark', dark);
        set({ isDark: dark });
      },
    }),
    { name: 'itsm-theme' }
  )
);

export function initTheme(): void {
  const raw = localStorage.getItem('itsm-theme');
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed.state?.isDark) {
        document.documentElement.classList.add('dark');
      }
    } catch {}
  }
}
