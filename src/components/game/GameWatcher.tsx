import { useEffect, useRef } from 'react';
import { BADGES, unlockedBadges } from '@/lib/badges';
import { burst } from '@/lib/confetti';
import { minutesOn, targetOn, isScheduled } from '@/lib/metrics';
import { PERFECT_LINES, QUOTES, randomPick, TARGET_LINES } from '@/lib/quotes';
import { chime } from '@/lib/sound';
import { XP } from '@/lib/game';
import { useStore } from '@/store';
import { useAllCategories, useMetricContext } from '@/store/selectors';
import { useGame } from '@/store/useGame';
import { useUi } from '@/store/ui';

type Snapshot = {
  xp: number;
  level: number;
  badges: Set<string>;
  hits: Set<string>;
  perfect: boolean;
  quests: Set<string>;
};

type CelebrationInput = Parameters<ReturnType<typeof useUi.getState>['celebrate']>[0][number];

/**
 * Watches derived game state and fires rewards when a log the user just made
 * crosses a threshold: a target, a quest, a perfect day, a badge or a level.
 */
export function GameWatcher() {
  const game = useGame();
  const ctx = useMetricContext();
  const categories = useAllCategories();
  const logs = useStore((s) => s.logs);
  const settings = useStore((s) => s.settings);
  const nonce = useUi((s) => s.logNonce);
  const prev = useRef<Snapshot | null>(null);
  const seenNonce = useRef(nonce);

  useEffect(() => {
    const scheduled = categories.filter((c) => isScheduled(c, ctx.today, ctx));
    const hits = new Set(
      scheduled
        .filter((c) => minutesOn(logs, ctx.today, c.id) >= targetOn(c, ctx.today))
        .map((c) => c.id),
    );
    const snap: Snapshot = {
      xp: game.xp,
      level: game.level,
      badges: unlockedBadges(game),
      hits,
      perfect: scheduled.length > 0 && hits.size === scheduled.length,
      quests: new Set(game.quests.filter((q) => q.done).map((q) => q.id)),
    };
    const before = prev.current;
    prev.current = snap;
    const fromUser = nonce !== seenNonce.current;
    seenNonce.current = nonce;
    if (!before || !fromUser) return;

    const gain = snap.xp - before.xp;
    if (gain > 0) useUi.getState().pulseXp(gain);
    if (settings.celebrations === false) return;

    const items: CelebrationInput[] = [];
    for (const c of scheduled) {
      if (snap.hits.has(c.id) && !before.hits.has(c.id)) {
        items.push({
          kind: 'target',
          category: c,
          line: randomPick(TARGET_LINES),
          xp: XP.targetHit,
        });
      }
    }
    for (const q of game.quests) {
      if (snap.quests.has(q.id) && !before.quests.has(q.id))
        items.push({ kind: 'quest', quest: q });
    }
    if (snap.perfect && !before.perfect) {
      items.push({
        kind: 'perfect',
        quote: randomPick(QUOTES),
        line: randomPick(PERFECT_LINES),
        xp: XP.perfectDay,
      });
    }
    // One big pop-up per log at most: the first badge gets a modal only when
    // nothing bigger (perfect day, level up) is already showing one.
    let modalTaken = items.some((i) => i.kind === 'perfect') || snap.level > before.level;
    for (const b of BADGES) {
      if (snap.badges.has(b.id) && !before.badges.has(b.id)) {
        items.push({ kind: 'badge', badge: b, asToast: modalTaken });
        modalTaken = true;
      }
    }
    if (snap.level > before.level) {
      items.unshift({
        kind: 'level',
        level: snap.level,
        title: game.title,
        quote: randomPick(QUOTES),
      });
    }
    if (items.length === 0) return;

    const big = items.some((i) => i.kind === 'level' || i.kind === 'perfect');
    burst(snap.level > before.level ? 'epic' : big ? 'big' : 'small');
    if (settings.sounds !== false) chime(big ? 'level' : 'win');
    useUi.getState().celebrate(items);
  }, [game, logs, categories, ctx, nonce, settings.celebrations, settings.sounds]);

  return null;
}
