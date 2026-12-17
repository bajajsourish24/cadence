export function Kbd({ children }: { children: string }) {
  return (
    <kbd className="num inline-flex h-5 min-w-5 items-center justify-center rounded border border-border bg-elevated px-1 text-[11px] text-muted">
      {children}
    </kbd>
  );
}
