'use client';

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useState } from 'react';
import { toast } from 'sonner';

export function BrandVoiceEditor() {
  const [guidelines, setGuidelines] = useState(
    'Clinical precision meets human warmth. Never fear-based. Short sentences. Active voice. Data-backed claims only. Forbidden words: revolutionary, game-changing, miracle.'
  );
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // API call would go here
      await new Promise((resolve) => setTimeout(resolve, 500));
      toast.success('Brand voice guidelines saved');
    } catch {
      toast.error('Failed to save guidelines');
    } finally {
      setIsSaving(false);
    }
  };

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
        onClick={handleSave}
        disabled={isSaving}
        className="bg-[#8ca8b6] hover:bg-[#7a9aa8] text-white"
      >
        {isSaving ? 'Saving...' : 'Save Changes'}
      </Button>
    </Card>
  );
}
