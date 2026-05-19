'use client';

import { Button } from '@/components/ui/button';
import { Sparkles, CalendarDays, Workflow } from 'lucide-react';
import Link from 'next/link';

export function QuickActionsBar() {
  return (
    <div className="flex flex-col sm:flex-row gap-3">
      <Link href="/generate" className="flex-1">
        <Button className="w-full bg-[#8ca8b6] hover:bg-[#7a9aa8] text-white gap-2">
          <Sparkles className="w-4 h-4" />
          Generate New Article
        </Button>
      </Link>
      <Link href="/calendar" className="flex-1">
        <Button variant="outline" className="w-full gap-2">
          <CalendarDays className="w-4 h-4" />
          View Calendar
        </Button>
      </Link>
      <Link href="/pipeline" className="flex-1">
        <Button variant="outline" className="w-full gap-2">
          <Workflow className="w-4 h-4" />
          Check Pipeline
        </Button>
      </Link>
    </div>
  );
}
