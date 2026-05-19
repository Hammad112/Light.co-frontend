'use client';

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Trash2, Plus } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

const INITIAL_KEYWORDS = [
  { text: 'visceral fat', priority: 'high' as const },
  { text: 'metabolic age', priority: 'high' as const },
  { text: 'body composition', priority: 'high' as const },
  { text: 'muscle mass', priority: 'medium' as const },
  { text: 'inflammation markers', priority: 'medium' as const },
  { text: 'DEXA scan alternative', priority: 'high' as const },
];

export function KeywordPoolManager() {
  const [keywords, setKeywords] = useState(INITIAL_KEYWORDS);
  const [newKeyword, setNewKeyword] = useState('');

  const handleAddKeyword = () => {
    if (!newKeyword.trim()) {
      toast.error('Please enter a keyword');
      return;
    }

    setKeywords([...keywords, { text: newKeyword, priority: 'medium' }]);
    setNewKeyword('');
    toast.success('Keyword added');
  };

  const handleDeleteKeyword = (index: number) => {
    setKeywords(keywords.filter((_, i) => i !== index));
    toast.success('Keyword removed');
  };

  const togglePriority = (index: number) => {
    const priorities = ['high', 'medium', 'low'];
    const current = keywords[index].priority;
    const currentIndex = priorities.indexOf(current);
    const nextPriority = priorities[(currentIndex + 1) % priorities.length];
    
    const updated = [...keywords];
    updated[index].priority = nextPriority as any;
    setKeywords(updated);
  };

  const priorityColors = {
    high: 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300',
    medium: 'bg-amber-100 dark:bg-amber-900 text-amber-700 dark:text-amber-300',
    low: 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300',
  };

  return (
    <Card className="p-6 border border-zinc-200 dark:border-zinc-800">
      <h2 className="text-lg font-semibold text-zinc-900 dark:text-white mb-4">
        Keyword Pool Manager
      </h2>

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

      <Button variant="outline" size="sm" className="mb-6">
        Import CSV
      </Button>

      <div className="space-y-2">
        {keywords.map((keyword, i) => (
          <div
            key={i}
            className="flex items-center justify-between p-3 bg-zinc-50 dark:bg-zinc-900/50 rounded-lg border border-zinc-200 dark:border-zinc-800"
          >
            <div className="flex items-center gap-3 flex-1">
              <span className="text-sm text-zinc-900 dark:text-white">{keyword.text}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => togglePriority(i)}
                className="cursor-pointer"
              >
                <Badge
                  className={`text-xs cursor-pointer ${priorityColors[keyword.priority]}`}
                  variant="outline"
                >
                  {keyword.priority.toUpperCase()}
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
          Total keywords: {keywords.length}
        </p>
      </div>
    </Card>
  );
}
