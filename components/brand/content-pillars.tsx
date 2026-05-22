'use client';

import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { brandApi } from '@/lib/api';
import { toast } from 'sonner';

const DEFAULT_PILLARS = [
  'Body composition education',
  'LIGHT vs alternatives',
  'Metabolic health optimization',
  'Science & research',
  'Real user results',
];

export function ContentPillars() {
  const queryClient = useQueryClient();
  const { data: brand } = useQuery({
    queryKey: ['brand'],
    queryFn: () => brandApi.getSettings(),
  });
  const [pillars, setPillars] = useState<string[]>(DEFAULT_PILLARS);
  const initialized = useRef(false);

  useEffect(() => {
    if (brand && !initialized.current) {
      try {
        const parsed = JSON.parse(brand.content_pillars || '[]');
        if (Array.isArray(parsed) && parsed.length > 0) setPillars(parsed);
      } catch {
        /* keep defaults */
      }
      initialized.current = true;
    }
  }, [brand]);

  const handleUpdate = (index: number, value: string) => {
    const updated = [...pillars];
    updated[index] = value;
    setPillars(updated);
  };

  const { mutate: save, isPending } = useMutation({
    mutationFn: () =>
      brandApi.updateSettings({ content_pillars: JSON.stringify(pillars) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['brand'] });
      toast.success('Content pillars saved');
    },
    onError: (e: any) => toast.error(e?.message || 'Failed to save pillars'),
  });

  return (
    <Card className="p-6 border border-zinc-200 dark:border-zinc-800">
      <h2 className="text-lg font-semibold text-zinc-900 dark:text-white mb-4">
        Content Pillars
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        {pillars.map((pillar, i) => (
          <div key={i}>
            <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-2 block">
              Pillar {i + 1}
            </label>
            <Input
              value={pillar}
              onChange={(e) => handleUpdate(i, e.target.value)}
              placeholder="Enter pillar name..."
            />
          </div>
        ))}
      </div>

      <Button
        onClick={() => save()}
        disabled={isPending}
        className="bg-[#8ca8b6] hover:bg-[#7a9aa8] text-white"
      >
        {isPending ? 'Saving...' : 'Save Pillars'}
      </Button>
    </Card>
  );
}
