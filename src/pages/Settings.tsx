import { AccountSection } from '@/components/settings/AccountSection';
import { AboutSection } from '@/components/settings/AboutSection';
import { DataSection } from '@/components/settings/DataSection';
import { PreferencesSection } from '@/components/settings/PreferencesSection';

export default function SettingsPage() {
  return (
    <div className="space-y-4 md:space-y-5">
      <div>
        <h1 className="text-lg font-semibold tracking-tight">Settings</h1>
        <p className="text-[13px] text-muted">Preferences, backups and your data.</p>
      </div>
      <AccountSection />
      <PreferencesSection />
      <DataSection />
      <AboutSection />
    </div>
  );
}
