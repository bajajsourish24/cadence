import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useLocation, useNavigate, useOutlet } from 'react-router-dom';
import { CelebrationLayer } from '@/components/game/CelebrationLayer';
import { GameWatcher } from '@/components/game/GameWatcher';
import { TimerEngine } from '@/components/focus/TimerEngine';
import { BottomNav } from '@/components/layout/BottomNav';
import { ShortcutHelp } from '@/components/layout/ShortcutHelp';
import { Sidebar } from '@/components/layout/Sidebar';
import { TopBar } from '@/components/layout/TopBar';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { useKeyboardShortcuts } from './shortcuts';
import { CommandPalette } from '@/components/fx/CommandPalette';
import { DailyIntro } from '@/components/fx/DailyIntro';
import { LivingSky } from '@/components/fx/LivingSky';
import { ParticleLayer } from '@/components/fx/Particles';
import { useSpotlight } from '@/components/fx/useSpotlight';

export function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [help, setHelp] = useState(false);
  const outlet = useOutlet();
  useSpotlight();

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [location.pathname]);

  const logToday = useCallback(() => {
    navigate('/', { state: { focusLog: Date.now() } });
  }, [navigate]);

  const shortcuts = useMemo(
    () => ({
      t: () => navigate('/'),
      f: () => navigate('/focus'),
      p: () => navigate('/progress'),
      c: () => navigate('/calendar'),
      i: () => navigate('/insights'),
      n: logToday,
      '?': () => setHelp((h) => !h),
    }),
    [navigate, logToday],
  );
  useKeyboardShortcuts(shortcuts);

  return (
    <div className="flex min-h-screen">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-input focus:bg-accent focus:px-3 focus:py-2 focus:text-sm focus:text-white"
      >
        Skip to content
      </a>
      <Sidebar onShowShortcuts={() => setHelp(true)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar onLogToday={logToday} />
        <main
          id="main"
          className="mx-auto w-full min-w-0 max-w-[1200px] flex-1 overflow-x-clip px-4 pb-28 pt-6 md:px-8 md:pb-12 md:pt-8"
        >
          <Suspense fallback={<PageSkeleton />}>
            {/* Enter-only transition: exit animations can stall when a page removes list items. */}
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            >
              {outlet}
            </motion.div>
          </Suspense>
        </main>
      </div>
      <BottomNav />
      <LivingSky />
      <ParticleLayer />
      <CommandPalette />
      <DailyIntro />
      <GameWatcher />
      <TimerEngine />
      <CelebrationLayer />
      <ShortcutHelp open={help} onClose={() => setHelp(false)} />
    </div>
  );
}
