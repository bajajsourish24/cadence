import { ExternalLink, ShieldCheck } from 'lucide-react';
import { LogoMark } from '@/components/ui/Logo';
import { Section } from './Section';

export const REPO_URL = 'https://github.com/bajajsourish24/cadence';

export function AboutSection() {
  return (
    <Section title="About">
      <div className="flex items-center gap-3">
        <LogoMark size={32} />
        <div>
          <div className="text-sm font-semibold">Cadence</div>
          <div className="num text-xs text-muted">v{__APP_VERSION__}</div>
        </div>
      </div>
      <p className="text-[13px] leading-relaxed text-muted">
        A calm, honest tracker for the hours that matter. Open source under the MIT license.
      </p>
      <div className="flex items-start gap-2.5 rounded-input border border-border bg-bg/50 p-3 text-[13px]">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden />
        <p>
          <span className="font-medium">Your data never leaves your browser.</span>{' '}
          <span className="text-muted">
            No accounts, no servers, no analytics. Everything is stored locally on this device.
          </span>
        </p>
      </div>
      <a
        href={REPO_URL}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1.5 text-[13px] text-accent hover:underline"
      >
        View source on GitHub <ExternalLink className="h-3.5 w-3.5" aria-hidden />
      </a>
    </Section>
  );
}
