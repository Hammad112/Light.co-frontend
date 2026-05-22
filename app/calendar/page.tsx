import { CalendarView } from '@/components/calendar/calendar-view';
import { CalendarStats } from '@/components/calendar/calendar-stats';
import { GradientOverlay } from '@/components/gradient-overlay';

export const metadata = {
  title: 'Calendar | LIGHT Health AI Content OS',
  description: 'Schedule and manage your content publication',
};

export default function CalendarPage() {
  return (
    <div className="relative min-h-screen">
      <GradientOverlay />
      
      <div className="relative z-10 p-4 md:p-8 space-y-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-600 via-teal-600 to-green-600 bg-clip-text text-transparent mb-2">
            Content Calendar
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-lg">
            Schedule and track your content publication across all channels
          </p>
        </div>

        <CalendarStats />
        <CalendarView />
      </div>
    </div>
  );
}
