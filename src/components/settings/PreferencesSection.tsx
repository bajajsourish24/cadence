import { MIN_DATE } from '@/lib/export';
import { useEffect, useState } from 'react';
import { Input } from '@/components/ui/Field';
import { Segmented } from '@/components/ui/Segmented';
import { useToast } from '@/components/ui/toast-context';
import { isDateKey } from '@/lib/dates';
import { useStore } from '@/store';
import { useToday } from '@/store/selectors';
import type { ThemePref } from '@/types';
import { Row, Section } from './Section';

export function PreferencesSection() {
  const settings = useStore((s) => s.settings);
  const updateSettings = useStore((s) => s.updateSettings);
  const today = useToday();
  const { toast } = useToast();
  const [name, setName] = useState(settings.userName ?? '');
  useEffect(() => setName(settings.userName ?? ''), [settings.userName]);

  return (
    <Section title="Preferences" description="How Cadence looks and how your weeks are counted.">
      <Row label="Theme">
        <Segmented<ThemePref>
          label="Theme"
          value={settings.theme}
          onChange={(theme) => updateSettings({ theme })}
          options={[
            { value: 'dark', label: 'Dark' },
            { value: 'light', label: 'Light' },
            { value: 'system', label: 'System' },
          ]}
        />
      </Row>
      <Row label="Week starts on">
        <Segmented<'1' | '0'>
          label="Week starts on"
          value={String(settings.weekStartsOn) as '1' | '0'}
          onChange={(v) => updateSettings({ weekStartsOn: v === '1' ? 1 : 0 })}
          options={[
            { value: '1', label: 'Monday' },
            { value: '0', label: 'Sunday' },
          ]}
        />
      </Row>
      <Row label="Celebrations" hint="Confetti, reward pop-ups and level-up screens.">
        <Segmented<'on' | 'off'>
          label="Celebrations"
          value={settings.celebrations === false ? 'off' : 'on'}
          onChange={(v) => updateSettings({ celebrations: v === 'on' })}
          options={[
            { value: 'on', label: 'On' },
            { value: 'off', label: 'Off' },
          ]}
        />
      </Row>
      <Row label="Sounds" hint="A soft chime when you hit a target or level up.">
        <Segmented<'on' | 'off'>
          label="Sounds"
          value={settings.sounds === false ? 'off' : 'on'}
          onChange={(v) => updateSettings({ sounds: v === 'on' })}
          options={[
            { value: 'on', label: 'On' },
            { value: 'off', label: 'Off' },
          ]}
        />
      </Row>
      <Row label="Your name" hint="Used in the greeting on Today.">
        <Input
          aria-label="Your name"
          className="w-full sm:w-56"
          value={name}
          maxLength={40}
          placeholder="Optional"
          onChange={(e) => setName(e.target.value)}
          onBlur={() => {
            if ((settings.userName ?? '') !== name.trim()) {
              updateSettings({ userName: name.trim() || undefined });
              toast('Name saved');
            }
          }}
        />
      </Row>
      <Row label="Tracking start date" hint="Days before this never count toward scores.">
        <Input
          type="date"
          aria-label="Tracking start date"
          className="num w-full sm:w-44"
          value={settings.trackingStartDate}
          min={MIN_DATE}
          max={today}
          onChange={(e) => {
            const v = e.target.value;
            if (isDateKey(v) && v >= MIN_DATE && v <= today) {
              updateSettings({ trackingStartDate: v });
              toast('Tracking start updated');
            }
          }}
        />
      </Row>
    </Section>
  );
}
