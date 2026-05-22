'use client';

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { brandApi } from '@/lib/api';
import { toast } from 'sonner';

const DEFAULT_PROMPT = `You are an expert health tech writer for LIGHT Health, a clinical-grade home body scanner. Your articles are clinically precise, data-backed, and written for health-conscious audiences.

Guidelines:
- Use active voice and short sentences
- Back all claims with scientific evidence
- Never use fear-based language
- Focus on the science of body composition analysis
- Reference biomarkers accurately: visceral fat, lean mass, metabolic age, etc.
- Explain how LIGHT's 30-second scan compares to traditional methods (DEXA, InBody)
- Keep tone professional yet accessible

Article structure:
1. Hook that connects to reader's health goals
2. Problem statement (why traditional methods fall short)
3. Science explanation (clear, accessible)
4. LIGHT solution and benefits
5. Actionable takeaway
6. CTA to learn more or try LIGHT`;

export function SystemPromptEditor() {
  const queryClient = useQueryClient();
  const { data: brand } = useQuery({
    queryKey: ['brand'],
    queryFn: () => brandApi.getSettings(),
  });
  const [prompt, setPrompt] = useState(DEFAULT_PROMPT);
  const initialized = useRef(false);

  useEffect(() => {
    if (brand && !initialized.current) {
      setPrompt(brand.system_prompt || DEFAULT_PROMPT);
      initialized.current = true;
    }
  }, [brand]);

  const { mutate: save, isPending } = useMutation({
    mutationFn: () => brandApi.updateSettings({ system_prompt: prompt }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['brand'] });
      toast.success('System prompt saved');
    },
    onError: (e: any) => toast.error(e?.message || 'Failed to save prompt'),
  });

  return (
    <Card className="p-6 border border-zinc-200 dark:border-zinc-800">
      <h2 className="text-lg font-semibold text-zinc-900 dark:text-white mb-2">
        System Prompt
      </h2>
      <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-4">
        This prompt is injected before every article generation
      </p>
      <Textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        className="min-h-64 mb-4 font-mono text-xs"
      />
      <div className="flex items-center justify-between">
        <span className="text-xs text-zinc-500 dark:text-zinc-400">
          {prompt.length} characters
        </span>
        <Button
          onClick={() => save()}
          disabled={isPending}
          className="bg-[#8ca8b6] hover:bg-[#7a9aa8] text-white"
        >
          {isPending ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>
    </Card>
  );
}
