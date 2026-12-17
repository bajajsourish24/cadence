import { useEffect } from 'react';
import { useStore } from '@/store';

/** Applies the theme preference to <html>, following the OS when set to "system". */
export function useApplyTheme() {
  const theme = useStore((s) => s.settings.theme);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && mq.matches);
      document.documentElement.classList.toggle('dark', dark);
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute('content', dark ? '#0A0B0F' : '#FAFAF9');
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [theme]);
}

export function isDarkActive(): boolean {
  return document.documentElement.classList.contains('dark');
}
