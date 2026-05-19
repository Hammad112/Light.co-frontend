'use client';

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Zap, Play } from 'lucide-react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { pipelineApi } from '@/lib/api';
import { toast } from 'sonner';
import { format } from 'date-fns';

export function PipelineCards() {
  const { data: statuses = [], isLoading, refetch } = useQuery({
    queryKey: ['pipeline-status'],
    queryFn: () => pipelineApi.getStatus(),
    refetchInterval: 10000,
  });

  const { mutate: runPipeline, isPending } = useMutation({
    mutationFn: () => pipelineApi.run(),
    onSuccess: () => {
      toast.success('Pipeline triggered');
      refetch();
    },
    onError: () => {
      toast.error('Failed to trigger pipeline');
    },
  });

  const statusColors = {
    running: 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300',
    active: 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300',
    warning: 'bg-amber-100 dark:bg-amber-900 text-amber-700 dark:text-amber-300',
    error: 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300',
    idle: 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300',
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">Pipeline Status</h2>
        <Button
          onClick={() => runPipeline()}
          disabled={isPending}
          className="bg-[#8ca8b6] hover:bg-[#7a9aa8] text-white gap-2"
        >
          <Play className="w-4 h-4" />
          {isPending ? 'Running...' : 'Run Now'}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading ? (
          [...Array(6)].map((_, i) => (
            <Card key={i} className="p-6 border border-zinc-200 dark:border-zinc-800 animate-pulse">
              <div className="h-4 bg-zinc-200 dark:bg-zinc-800 rounded mb-4 w-1/2"></div>
              <div className="h-8 bg-zinc-200 dark:bg-zinc-800 rounded mb-4"></div>
              <div className="h-4 bg-zinc-200 dark:bg-zinc-800 rounded"></div>
            </Card>
          ))
        ) : (
          statuses.map((status) => (
            <Card key={status.id} className="p-6 border border-zinc-200 dark:border-zinc-800">
              <div className="flex items-start justify-between mb-4">
                <h3 className="font-medium text-zinc-900 dark:text-white">{status.name}</h3>
                <div className={`w-3 h-3 rounded-full ${
                  status.status === 'active' ? 'bg-green-500' :
                  status.status === 'warning' ? 'bg-amber-500' :
                  status.status === 'error' ? 'bg-red-500' :
                  status.status === 'running' ? 'bg-blue-500 animate-pulse' :
                  'bg-zinc-400'
                }`}></div>
              </div>

              <div className="mb-4">
                <p className="text-3xl font-bold text-zinc-900 dark:text-white">
                  {status.metric}
                </p>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
                  {status.metricLabel}
                </p>
              </div>

              <div className="space-y-2 text-xs text-zinc-600 dark:text-zinc-400 pt-4 border-t border-zinc-200 dark:border-zinc-700">
                {status.lastRun && (
                  <p>
                    <span className="text-zinc-700 dark:text-zinc-300 font-medium">Last run:</span> {format(new Date(status.lastRun), 'MMM d, h:mm a')}
                  </p>
                )}
                {status.nextRun && (
                  <p>
                    <span className="text-zinc-700 dark:text-zinc-300 font-medium">Next run:</span> {format(new Date(status.nextRun), 'MMM d, h:mm a')}
                  </p>
                )}
              </div>

              <Button variant="outline" size="sm" className="w-full mt-4 text-xs">
                View Logs
              </Button>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
