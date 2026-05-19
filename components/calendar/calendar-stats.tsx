'use client';

import { Card } from '@/components/ui/card';

export function CalendarStats() {
  const stats = [
    { label: 'Published This Month', value: 12 },
    { label: 'Scheduled', value: 5 },
    { label: 'In Draft', value: 3 },
    { label: 'Avg SEO Score', value: '87/100' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, i) => (
        <Card key={i} className="p-4 border border-zinc-200 dark:border-zinc-800">
          <p className="text-xs text-zinc-600 dark:text-zinc-400 font-medium mb-1">
            {stat.label}
          </p>
          <p className="text-2xl font-semibold text-zinc-900 dark:text-white">
            {stat.value}
          </p>
        </Card>
      ))}
    </div>
  );
}
