import { ApiKeysSettings } from '@/components/settings/api-keys-settings';
import { GradientOverlay } from '@/components/gradient-overlay';

export const metadata = {
  title: 'Settings | LIGHT Health AI Content OS',
  description: 'Manage your API keys and integrations',
};

export default function SettingsPage() {
  return (
    <div className="relative min-h-screen">
      <GradientOverlay />
      
      <div className="relative z-10 p-4 md:p-8 space-y-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-600 via-slate-600 to-slate-600 bg-clip-text text-transparent mb-2">
            Settings
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-lg">
            Configure your API keys, integrations, and preferences
          </p>
        </div>

        <ApiKeysSettings />
      </div>
    </div>
  );
}
