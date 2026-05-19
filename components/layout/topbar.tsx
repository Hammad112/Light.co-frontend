'use client';

import { usePathname } from 'next/navigation';
import { Moon, Sun, Plus } from 'lucide-react';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useEffect, useState } from 'react';

const pageTitle: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/generate': 'Generate Article',
  '/calendar': 'Content Calendar',
  '/pipeline': 'Pipeline Status',
  '/brand': 'Brand OS',
  '/settings': 'Settings',
};

export function TopBar() {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const title = pageTitle[pathname] || 'Dashboard';
  const isGeneratePage = pathname === '/generate';

  if (!mounted) return null;

  return (
    <header className="h-[60px] border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 flex items-center justify-between px-6">
      <h1 className="text-lg font-medium text-zinc-900 dark:text-white">
        {title}
      </h1>

      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="w-9 h-9 px-0"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-zinc-500" />
          ) : (
            <Moon className="w-4 h-4 text-zinc-500" />
          )}
        </Button>

        {isGeneratePage && (
          <Link href="/generate">
            <Button className="bg-[#8ca8b6] hover:bg-[#7a9aa8] text-white gap-2">
              <Plus className="w-4 h-4" />
              New Article
            </Button>
          </Link>
        )}

        {!isGeneratePage && (
          <Link href="/generate">
            <Button className="bg-[#8ca8b6] hover:bg-[#7a9aa8] text-white gap-2">
              <Plus className="w-4 h-4" />
              New Article
            </Button>
          </Link>
        )}
      </div>
    </header>
  );
}
