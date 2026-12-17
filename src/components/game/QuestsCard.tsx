import { motion } from 'framer-motion';
import { Check, ScrollText } from 'lucide-react';
import { Card, CardHeader } from '@/components/ui/Card';
import { cn } from '@/lib/cn';
import type { Quest } from '@/lib/quests';

export function QuestsCard({ quests }: { quests: Quest[] }) {
  const done = quests.filter((q) => q.done).length;
  return (
    <Card>
      <CardHeader
        title={
          <span className="flex items-center gap-2">
            <ScrollText className="h-4 w-4 text-amber-400" aria-hidden /> Daily quests
          </span>
        }
        description="New quests every day. Finish them for bonus XP."
        action={
          <span className="num rounded-full bg-elevated px-2 py-0.5 text-xs text-muted">
            {done}/{quests.length}
          </span>
        }
      />
      <ul className="space-y-2.5 p-5 pt-4">
        {quests.length === 0 && (
          <li className="text-[13px] text-muted">No quests today. Enjoy the rest day.</li>
        )}
        {quests.map((q, i) => (
          <motion.li
            key={q.id}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.06 }}
            className={cn(
              'rounded-input border p-3 transition-colors',
              q.done ? 'border-emerald-500/30 bg-emerald-500/[0.07]' : 'border-border bg-bg/30',
            )}
          >
            <div className="flex items-center gap-3">
              <span
                className={cn(
                  'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border',
                  q.done
                    ? 'border-transparent bg-emerald-500 text-white'
                    : 'border-border text-transparent',
                )}
              >
                <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p
                  className={cn(
                    'text-[13px] font-medium',
                    q.done && 'text-muted line-through decoration-emerald-500/60',
                  )}
                >
                  {q.title}
                </p>
                <p className="text-xs text-muted">{q.detail}</p>
              </div>
              <span className="num shrink-0 text-xs font-semibold text-fuchsia-400">
                +{q.xp} XP
              </span>
            </div>
            {!q.done && (
              <div className="ml-9 mt-2 h-1 overflow-hidden rounded-full bg-border">
                <motion.div
                  className="h-full rounded-full bg-amber-400"
                  animate={{ width: `${q.progress * 100}%` }}
                />
              </div>
            )}
            <span className="sr-only">
              {q.done ? 'Completed' : `${Math.round(q.progress * 100)}% done`}
            </span>
          </motion.li>
        ))}
      </ul>
    </Card>
  );
}
