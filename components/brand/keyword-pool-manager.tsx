'use client';

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Trash2, Plus } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { brandApi } from '@/lib/api';
import { toast } from 'sonner';

type Priority = 'high' | 'medium' | 'low';
interface Keyword {
  text: string;
  priority: Priority;
}

const INITIAL_KEYWORDS: Keyword[] = [
  { text: 'visceral fat', priority: 'high' },
  { text: 'metabolic age', priority: 'high' },
  { text: 'body composition', priority: 'high' },
  { text: 'muscle mass', priority: 'medium' },
  { text: 'inflammation markers', priority: 'medium' },
  { text: 'DEXA scan alternative', priority: 'high' },
];

const priorityColors: Record<Priority, string> = {
  high: 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300',
  medium: 'bg-amber-100 dark:bg-amber-900 text-amber-700 dark:text-amber-300',
  low: 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300',
};

export function KeywordPoolManager() {
  const queryClient = useQueryClient();
  const { data: brand } = useQuery({
    queryKey: ['brand'],
    queryFn: () => brandApi.getSettings(),
  });
  const [keywords, setKeywords] = useState<Keyword[]>(INITIAL_KEYWORDS);
  const [newKeyword, setNewKeyword] = useState('');
  const initialized = useRef(false);

  useEffect(() => {
    if (brand && !initialized.current) {
      try {
        const parsed = JSON.parse(brand.keyword_pool || '[]');
        if (Array.isArray(parsed) && parsed.length > 0) setKeywords(parsed);
      } catch {
        /* keep defaults */
      }
      initialized.current = true;
    }
  }, [brand]);

  const handleAddKeyword = () => {
    if (!newKeyword.trim()) {
      toast.error('Please enter a keyword');
      return;
    }
    setKeywords([...keywords, { text: newKeyword.trim(), priority: 'medium' }]);
    setNewKeyword('');
  };

  const handleDeleteKeyword = (index: number) => {
    setKeywords(keywords.filter((_, i) => i !== index));
  };

  const togglePriority = (index: number) => {
    const order: Priority[] = ['high', 'medium', 'low'];
    const updated = [...keywords];
    const current = order.indexOf(updated[index].priority);
    updated[index] = {
      ...updated[index],
      priority: order[(current + 1) % order.length],
    };
    setKeywords(updated);
  };

  const { mutate: save, isPending } = useMutation({
    mutationFn: () =>
      brandApi.updateSettings({ keyword_pool: JSON.stringify(keywords) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['brand'] });
      toast.success('Keyword pool saved');
    },
    onError: (e: any) => toast.error(e?.message || 'Failed to save keywords'),
  });

  return (
    <Card className="p-6 border border-zinc-200 dark:border-zinc-800">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">
          Keyword Pool Manager
        </h2>
        <Button
          onClick={() => save()}
          disabled={isPending}
          className="bg-[#8ca8b6] hover:bg-[#7a9aa8] text-white"
          size="sm"
        >
          {isPending ? 'Saving...' : 'Save Pool'}
        </Button>
      </div>

      <div className="flex gap-2 mb-6">
        <Input
          placeholder="Enter new keyword..."
          value={newKeyword}
          onChange={(e) => setNewKeyword(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAddKeyword()}
        />
        <Button
          onClick={handleAddKeyword}
          className="bg-[#8ca8b6] hover:bg-[#7a9aa8] text-white gap-2"
        >
          <Plus className="w-4 h-4" />
          Add
        </Button>
      </div>

      <div className="space-y-2">
        {keywords.map((keyword, i) => (
          <div
            key={i}
            className="flex items-center justify-between p-3 bg-zinc-50 dark:bg-zinc-900/50 rounded-lg border border-zinc-200 dark:border-zinc-800"
          >
            <span className="text-sm text-zinc-900 dark:text-white">
              {keyword.text}
            </span>
            <div className="flex items-center gap-2">
              <button onClick={() => togglePriority(i)} className="cursor-pointer">
                <Badge
                  className={`text-xs cursor-pointer ${priorityColors[keyword.priority] || priorityColors.medium}`}
                  variant="outline"
                >
                  {(keyword.priority || 'medium').toUpperCase()}
                </Badge>
              </button>
              <Button
                variant="ghost"
                size="sm"
                className="w-8 h-8 p-0"
                onClick={() => handleDeleteKeyword(i)}
              >
                <Trash2 className="w-4 h-4 text-red-500" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 pt-6 border-t border-zinc-200 dark:border-zinc-800">
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Total keywords: {keywords.length} — click a priority badge to cycle it,
          then "Save Pool" to persist.
        </p>
      </div>
    </Card>
  );
}
