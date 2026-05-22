'use client';

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Play } from 'lucide-react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { pipelineApi } from '@/lib/api';
import { toast } from 'sonner';

export function PipelineCards() {
  const { data: status, isLoading, refetch } = useQuery({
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
    onError: (e: any) => {
      toast.error(e?.message || 'Failed to trigger pipeline');
    },
  });

  // getStatus() returns { runs, total_runs, successful, failed } — an object.
  const totalRuns = status?.total_runs ?? 0;
  const successful = status?.successful ?? 0;
  const failed = status?.failed ?? 0;
  const successRate = totalRuns > 0 ? Math.round((successful / totalRuns) * 100) : 0;

  const cards = [
    { label: 'Total Runs', value: totalRuns, accent: 'from-indigo-500 to-purple-600' },
    { label: 'Successful', value: successful, accent: 'from-emerald-500 to-green-600' },
    { label: 'Failed', value: failed, accent: 'from-red-500 to-rose-600' },
    { label: 'Success Rate', value: `${successRate}%`, accent: 'from-cyan-500 to-blue-600' },
  ];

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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <Card key={c.label} className="p-6 border border-zinc-200 dark:border-zinc-800">
            <p className="text-sm font-medium text-zinc-600 dark:text-zinc-400 uppercase tracking-wider">
              {c.label}
            </p>
            <p
              className={`text-4xl font-bold mt-3 bg-gradient-to-r ${c.accent} bg-clip-text text-transparent`}
            >
              {isLoading ? '…' : c.value}
            </p>
          </Card>
        ))}
      </div>
    </div>
  );
}
