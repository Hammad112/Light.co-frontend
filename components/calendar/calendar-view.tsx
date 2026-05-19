'use client';

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { useState } from 'react';
import { format } from 'date-fns';

export function CalendarView() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [viewMode, setViewMode] = useState<'month' | 'week'>('month');

  return (
    <Card className="border border-zinc-200 dark:border-zinc-800 p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">Content Calendar</h2>
        <div className="flex gap-2">
          <Button
            variant={viewMode === 'month' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('month')}
          >
            Month
          </Button>
          <Button
            variant={viewMode === 'week' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('week')}
          >
            Week
          </Button>
        </div>
      </div>

      <div className="flex justify-center">
        <Calendar
          mode="single"
          selected={date}
          onSelect={setDate}
          className="rounded-lg border border-zinc-200 dark:border-zinc-800"
        />
      </div>

      {date && (
        <div className="mt-8 pt-8 border-t border-zinc-200 dark:border-zinc-800">
          <h3 className="font-medium text-zinc-900 dark:text-white mb-4">
            Articles for {format(date, 'MMMM d, yyyy')}
          </h3>
          <div className="flex flex-col items-center justify-center py-8">
            <p className="text-zinc-500 dark:text-zinc-400">No articles scheduled for this date</p>
          </div>
        </div>
      )}
    </Card>
  );
}
