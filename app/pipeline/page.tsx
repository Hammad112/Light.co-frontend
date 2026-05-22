import { PipelineCards } from '@/components/pipeline/pipeline-cards';
import { PipelineActivityLog } from '@/components/pipeline/pipeline-activity-log';
import { GradientOverlay } from '@/components/gradient-overlay';

export const metadata = {
  title: 'Pipeline | LIGHT Health AI Content OS',
  description: 'Monitor your content automation pipeline',
};

export default function PipelinePage() {
  return (
    <div className="relative min-h-screen">
      <GradientOverlay />
      
      <div className="relative z-10 p-4 md:p-8 space-y-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-600 via-red-600 to-pink-600 bg-clip-text text-transparent mb-2">
            Automation Pipeline
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-lg">
            Monitor your content generation and distribution pipeline
          </p>
        </div>

        <PipelineCards />
        <PipelineActivityLog />
      </div>
    </div>
  );
}
