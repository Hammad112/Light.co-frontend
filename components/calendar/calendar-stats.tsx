'use client';

import { Card } from '@/components/ui/card';
import { useQuery } from '@tanstack/react-query';
import { articlesApi } from '@/lib/api';

export function CalendarStats() {
  const { data } = useQuery({
    queryKey: ['articles', 'calendar'],
    queryFn: () => articlesApi.list(1, 100),
    refetchInterval: 30000,
  });
  const items: any[] = data?.items ?? [];

  const now = new Date();
  const publishedThisMonth = items.filter((a) => {
    if (a.status !== 'live' || !a.published_at) return false;
    const d = new Date(a.published_at);
    return (
      !isNaN(d.getTime()) &&
      d.getFullYear() === now.getFullYear() &&
      d.getMonth() === now.getMonth()
    );
  }).length;
  const scheduled = items.filter((a) => a.status === 'scheduled').length;
  const drafts = items.filter((a) => a.status === 'draft').length;
  const scored = items.filter((a) => a.seo_score != null);
  const avgSeo = scored.length
    ? Math.round(scored.reduce((s, a) => s + a.seo_score, 0) / scored.length)
    : 0;

  const stats = [
    { label: 'Published This Month', value: publishedThisMonth },
    { label: 'Scheduled', value: scheduled },
    { label: 'In Draft', value: drafts },
    { label: 'Avg SEO Score', value: scored.length ? `${avgSeo}/100` : '—' },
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
