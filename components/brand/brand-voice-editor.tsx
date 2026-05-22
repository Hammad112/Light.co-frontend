'use client';

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { brandApi } from '@/lib/api';
import { toast } from 'sonner';

const DEFAULT_VOICE =
  'Clinical precision meets human warmth. Never fear-based. Short sentences. Active voice. Data-backed claims only. Forbidden words: revolutionary, game-changing, miracle.';

export function BrandVoiceEditor() {
  const queryClient = useQueryClient();
  const { data: brand } = useQuery({
    queryKey: ['brand'],
    queryFn: () => brandApi.getSettings(),
  });
  const [guidelines, setGuidelines] = useState(DEFAULT_VOICE);
  const initialized = useRef(false);

  useEffect(() => {
    if (brand && !initialized.current) {
      setGuidelines(brand.brand_voice || DEFAULT_VOICE);
      initialized.current = true;
    }
  }, [brand]);

  const { mutate: save, isPending } = useMutation({
    mutationFn: () => brandApi.updateSettings({ brand_voice: guidelines }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['brand'] });
      toast.success('Brand voice guidelines saved');
    },
    onError: (e: any) => toast.error(e?.message || 'Failed to save guidelines'),
  });

  return (
    <Card className="p-6 border border-zinc-200 dark:border-zinc-800">
      <h2 className="text-lg font-semibold text-zinc-900 dark:text-white mb-4">
        Brand Voice Guidelines
      </h2>
      <Textarea
        value={guidelines}
        onChange={(e) => setGuidelines(e.target.value)}
        className="min-h-32 mb-4"
        placeholder="Enter your brand voice guidelines..."
      />
      <Button
        onClick={() => save()}
        disabled={isPending}
        className="bg-[#8ca8b6] hover:bg-[#7a9aa8] text-white"
      >
        {isPending ? 'Saving...' : 'Save Changes'}
      </Button>
    </Card>
  );
}
