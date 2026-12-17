import { motion } from 'framer-motion';

const WEEK = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const A = [480, 0, 0, 120, 0, 0, 120]; // binge
const B = [90, 120, 100, 110, 90, 100, 110]; // steady
const T = 120;

function Student({
  name,
  data,
  note,
  eff,
  tone,
}: {
  name: string;
  data: number[];
  note: string;
  eff: number;
  tone: string;
}) {
  const max = 480;
  return (
    <div className="glass rounded-[18px] border border-border/70 p-5">
      <div className="flex items-baseline justify-between">
        <p className="text-sm font-semibold">{name}</p>
        <p className="text-xs text-muted">12h this week</p>
      </div>
      <div className="mt-4 flex h-36 items-end gap-2">
        {data.map((m, i) => (
          <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
            <div className="relative flex h-28 w-full items-end">
              <div
                className="absolute inset-x-0 border-t border-dashed border-muted/60"
                style={{ bottom: `${(T / max) * 100}%` }}
              />
              <motion.div
                className="w-full rounded-t-[5px]"
                style={{ background: tone }}
                initial={{ height: 0 }}
                whileInView={{ height: `${(m / max) * 100}%` }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.07, duration: 0.6, ease: 'easeOut' }}
              />
            </div>
            <span className="text-[10px] text-subtle">{WEEK[i]}</span>
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-end justify-between gap-4">
        <p className="text-[13px] leading-relaxed text-muted">{note}</p>
        <div className="text-right">
          <motion.p
            className="num text-3xl font-semibold"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            {eff}%
          </motion.p>
          <p className="text-[11px] text-muted">efficiency</p>
        </div>
      </div>
    </div>
  );
}

export function HonestMath() {
  const effA = Math.round((A.reduce((s, m) => s + Math.min(m, T), 0) / (T * 7)) * 100);
  const effB = Math.round((B.reduce((s, m) => s + Math.min(m, T), 0) / (T * 7)) * 100);
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Student
        name="The all-nighter"
        data={A}
        tone="linear-gradient(180deg,#f472b6,#ec4899)"
        eff={effA}
        note="One 8-hour marathon, then mostly nothing. Feels productive. Isn't."
      />
      <Student
        name="The steady one"
        data={B}
        tone="linear-gradient(180deg,#a78bfa,#6366f1)"
        eff={effB}
        note="Close to the 2h target every single day. Same hours, real progress."
      />
    </div>
  );
}
