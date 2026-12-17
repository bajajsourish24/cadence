import { useEffect, type RefObject } from 'react';

const FOCUSABLE =
  'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])';

const OVERLAY = '[role="dialog"], [role="alertdialog"]';
let lastOutside: HTMLElement | null = null;
if (typeof document !== 'undefined') {
  // Remember the last element focused outside any overlay, so closing an overlay can
  // return focus there even when something inside it grabbed focus on mount.
  document.addEventListener(
    'focusin',
    (e) => {
      const t = e.target as HTMLElement | null;
      if (t && t !== document.body && !t.closest?.(OVERLAY)) lastOutside = t;
    },
    true,
  );
}

/** The element to return focus to when an overlay opening now closes. */
export function returnTarget(): HTMLElement | null {
  const active = document.activeElement as HTMLElement | null;
  if (active && active !== document.body && !active.closest?.(OVERLAY)) return active;
  return lastOutside;
}

/** Keeps Tab inside `ref` while active and returns focus to where it was on close. */
export function useFocusTrap(ref: RefObject<HTMLElement>, active: boolean) {
  useEffect(() => {
    if (!active) return;
    const previous = returnTarget();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab' || !ref.current) return;
      const nodes = ref.current.querySelectorAll<HTMLElement>(FOCUSABLE);
      if (nodes.length === 0) {
        e.preventDefault();
        return;
      }
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const inside = ref.current.contains(document.activeElement);
      if (e.shiftKey && (document.activeElement === first || !inside)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !inside)) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      if (previous && document.contains(previous)) previous.focus?.();
    };
  }, [ref, active]);
}

/** Focus the element marked autofocus inside `root`, or `root` itself. */
export function focusInitial(root: HTMLElement | null) {
  if (!root) return;
  const auto = root.querySelector<HTMLElement>('[autofocus], [data-autofocus]');
  (auto ?? root).focus();
}
