import { GeneratorPanel } from '@/components/generate/generator-panel';
import { ArticlePreviewPanel } from '@/components/generate/article-preview-panel';
import { GradientOverlay } from '@/components/gradient-overlay';

export const metadata = {
  title: 'Generate Article | LIGHT Health AI Content OS',
  description: 'Generate AI-powered health content with clinical precision',
};

export default function GeneratePage() {
  return (
    <div className="relative min-h-screen">
      <GradientOverlay />
      
      <div className="relative z-10 p-4 md:p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2">
            Content Generator
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-lg">
            Generate high-quality health articles powered by AI
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 min-h-[calc(100vh-240px)]">
          <GeneratorPanel />
          <div className="lg:col-span-2">
            <ArticlePreviewPanel />
          </div>
        </div>
      </div>
    </div>
  );
}
