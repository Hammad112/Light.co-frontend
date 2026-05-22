import { BrandVoiceEditor } from '@/components/brand/brand-voice-editor';
import { SystemPromptEditor } from '@/components/brand/system-prompt-editor';
import { KeywordPoolManager } from '@/components/brand/keyword-pool-manager';
import { ContentPillars } from '@/components/brand/content-pillars';
import { GradientOverlay } from '@/components/gradient-overlay';

export const metadata = {
  title: 'Brand OS | LIGHT Health AI Content OS',
  description: 'Manage your brand guidelines and content strategy',
};

export default function BrandPage() {
  return (
    <div className="relative min-h-screen">
      <GradientOverlay />
      
      <div className="relative z-10 p-4 md:p-8 space-y-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-rose-600 via-fuchsia-600 to-purple-600 bg-clip-text text-transparent mb-2">
            Brand Operating System
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-lg">
            Define your brand voice, guidelines, and content strategy
          </p>
        </div>

        <BrandVoiceEditor />
        <SystemPromptEditor />
        <KeywordPoolManager />
        <ContentPillars />
      </div>
    </div>
  );
}
