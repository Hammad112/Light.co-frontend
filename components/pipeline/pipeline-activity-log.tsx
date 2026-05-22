'use client';

import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useQuery } from '@tanstack/react-query';
import { pipelineApi } from '@/lib/api';
import { format } from 'date-fns';

function statusClass(status: string): string {
  if (status === 'completed' || status === 'success')
    return 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300';
  if (status === 'running')
    return 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300';
  if (status === 'failed')
    return 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300';
  return 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300';
}

function fmtDate(value?: string): string {
  if (!value) return '—';
  const d = new Date(value);
  return isNaN(d.getTime()) ? '—' : format(d, 'MMM d, h:mm a');
}

export function PipelineActivityLog() {
  const { data, isLoading } = useQuery({
    queryKey: ['pipeline-runs'],
    queryFn: () => pipelineApi.listRuns(50),
    refetchInterval: 10000,
  });

  // /api/pipeline/runs returns a bare array; guard for either shape.
  const runs = Array.isArray(data) ? data : ((data as any)?.items ?? []);

  if (isLoading) {
    return (
      <Card className="p-6 border border-zinc-200 dark:border-zinc-800">
        <p className="text-zinc-500 dark:text-zinc-400 text-sm">Loading activity...</p>
      </Card>
    );
  }

  return (
    <Card className="border border-zinc-200 dark:border-zinc-800 overflow-hidden">
      <div className="p-6 border-b border-zinc-200 dark:border-zinc-800">
        <h3 className="font-semibold text-zinc-900 dark:text-white">Recent Pipeline Runs</h3>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 dark:bg-zinc-900/50 border-b border-zinc-200 dark:border-zinc-800">
            <tr>
              <th className="px-6 py-3 text-left font-medium text-zinc-700 dark:text-zinc-300">
                Started
              </th>
              <th className="px-6 py-3 text-left font-medium text-zinc-700 dark:text-zinc-300">
                Run ID
              </th>
              <th className="px-6 py-3 text-left font-medium text-zinc-700 dark:text-zinc-300">
                Status
              </th>
              <th className="px-6 py-3 text-left font-medium text-zinc-700 dark:text-zinc-300">
                Detail
              </th>
            </tr>
          </thead>
          <tbody>
            {runs.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="px-6 py-8 text-center text-zinc-500 dark:text-zinc-400"
                >
                  No pipeline runs yet
                </td>
              </tr>
            ) : (
              runs.map((run: any) => (
                <tr
                  key={run.id}
                  className="border-b border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900/50"
                >
                  <td className="px-6 py-4 text-zinc-600 dark:text-zinc-400">
                    {fmtDate(run.started_at || run.created_at)}
                  </td>
                  <td className="px-6 py-4 font-mono text-xs text-zinc-600 dark:text-zinc-400">
                    {(run.id || '').slice(0, 8)}
                  </td>
                  <td className="px-6 py-4">
                    <Badge
                      variant="outline"
                      className={`text-xs border-0 ${statusClass(run.status)}`}
                    >
                      {(run.status || 'unknown').toUpperCase()}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-zinc-700 dark:text-zinc-300">
                    {run.error_message || '—'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
