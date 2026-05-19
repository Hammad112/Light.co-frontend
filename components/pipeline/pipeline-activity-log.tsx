'use client';

import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useQuery } from '@tanstack/react-query';
import { pipelineApi } from '@/lib/api';
import { format } from 'date-fns';

export function PipelineActivityLog() {
  const { data: logs = [], isLoading } = useQuery({
    queryKey: ['pipeline-log'],
    queryFn: () => pipelineApi.getLog(50),
    refetchInterval: 5000,
  });

  if (isLoading) {
    return (
      <Card className="p-6 border border-zinc-200 dark:border-zinc-800">
        <p className="text-zinc-500 dark:text-zinc-400 text-sm">Loading activity log...</p>
      </Card>
    );
  }

  return (
    <Card className="border border-zinc-200 dark:border-zinc-800 overflow-hidden">
      <div className="p-6 border-b border-zinc-200 dark:border-zinc-800">
        <h3 className="font-semibold text-zinc-900 dark:text-white">Activity Log</h3>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 dark:bg-zinc-900/50 border-b border-zinc-200 dark:border-zinc-800">
            <tr>
              <th className="px-6 py-3 text-left font-medium text-zinc-700 dark:text-zinc-300">
                Timestamp
              </th>
              <th className="px-6 py-3 text-left font-medium text-zinc-700 dark:text-zinc-300">
                Type
              </th>
              <th className="px-6 py-3 text-left font-medium text-zinc-700 dark:text-zinc-300">
                Message
              </th>
              <th className="px-6 py-3 text-left font-medium text-zinc-700 dark:text-zinc-300">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {logs.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-zinc-500 dark:text-zinc-400">
                  No activity yet
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr
                  key={log.id}
                  className="border-b border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900/50"
                >
                  <td className="px-6 py-4 text-zinc-600 dark:text-zinc-400">
                    {format(new Date(log.timestamp), 'MMM d, h:mm a')}
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant="outline" className="text-xs">
                      {log.type.replace('_', ' ').toUpperCase()}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-zinc-700 dark:text-zinc-300">
                    {log.message}
                  </td>
                  <td className="px-6 py-4">
                    <Badge
                      variant="outline"
                      className={`text-xs ${
                        log.status === 'success'
                          ? 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 border-0'
                          : log.status === 'warning'
                          ? 'bg-amber-100 dark:bg-amber-900 text-amber-700 dark:text-amber-300 border-0'
                          : 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 border-0'
                      }`}
                    >
                      {log.status.toUpperCase()}
                    </Badge>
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
