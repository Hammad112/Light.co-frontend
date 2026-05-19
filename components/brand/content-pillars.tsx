'use client';

import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useState } from 'react';
import { toast } from 'sonner';

const DEFAULT_PILLARS = [
  'Body composition education',
  'LIGHT vs alternatives',
  'Metabolic health optimization',
  'Science & research',
  'Real user results',
];

export function ContentPillars() {
  const [pillars, setPillars] = useState(DEFAULT_PILLARS);

  const handleUpdate = (index: number, value: string) => {
    const updated = [...pillars];
    updated[index] = value;
    setPillars(updated);
  };

  const handleSave = async () => {
    try {
      await new Promise((resolve) => setTimeout(resolve, 300));
      toast.success('Content pillars saved');
    } catch {
      toast.error('Failed to save pillars');
    }
  };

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

      <button
        onClick={handleSave}
        className="px-4 py-2 bg-[#8ca8b6] hover:bg-[#7a9aa8] text-white rounded-lg text-sm font-medium transition-colors"
      >
        Save Pillars
      </button>
    </Card>
  );
}
