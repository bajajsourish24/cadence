import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/cn';
import { NAV } from './nav';

export function BottomNav() {
  return (
    <nav
      aria-label="Primary"
      className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-border bg-bg/80 backdrop-blur-xl pb-safe md:hidden"
    >
      <div className="grid grid-cols-5">
        {NAV.filter((n) => n.mobile).map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              cn(
                'relative flex h-14 flex-col items-center justify-center gap-1 text-[11px] transition-colors',
                isActive ? 'text-text' : 'text-subtle',
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span className="absolute top-0 h-0.5 w-8 rounded-full bg-brand" aria-hidden />
                )}
                <Icon className={cn('h-[18px] w-[18px]', isActive && 'text-accent')} aria-hidden />
                {label}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
