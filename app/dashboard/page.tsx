import { StatCards } from '@/components/dashboard/stat-cards';
import { RecentArticlesTable } from '@/components/dashboard/recent-articles-table';
import { QuickActionsBar } from '@/components/dashboard/quick-actions-bar';
import { GradientOverlay } from '@/components/gradient-overlay';

export const metadata = {
  title: 'Dashboard | LIGHT Health AI Content OS',
  description: 'Overview of your AI-powered content generation',
};

export default function DashboardPage() {
  return (
    <div className="relative min-h-screen">
      {/* Gradient overlay background */}
      <GradientOverlay />
      
      {/* Main content */}
      <div className="relative z-10 p-4 md:p-8 space-y-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
            Dashboard
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-lg">
            Welcome back! Here&apos;s your content performance at a glance.
          </p>
        </div>

        {/* Stats Grid */}
        <StatCards />

        {/* Quick Actions & Recent Articles */}
        <div className="space-y-8">
          <QuickActionsBar />
          <RecentArticlesTable />
        </div>
      </div>
    </div>
  );
}
