'use client';

import { usePathname } from 'next/navigation';
import { Moon, Sun, Menu } from 'lucide-react';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';
import { useUIStore } from '@/lib/store';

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
  const { sidebarOpen, setSidebarOpen } = useUIStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const title = pageTitle[pathname] || 'Dashboard';

  if (!mounted) return null;

  return (
    <header className="h-[60px] border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 flex items-center justify-between px-4 md:px-6">
      <div className="flex items-center gap-2">
        {/* Hamburger — mobile only */}
        <button
          className="md:hidden p-1.5 -ml-1 rounded-md text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-label="Toggle menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-medium text-zinc-900 dark:text-white">
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-2 md:gap-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="w-9 h-9 px-0"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-zinc-500" />
          ) : (
            <Moon className="w-4 h-4 text-zinc-500" />
          )}
        </Button>
      </div>
    </header>
  );
}
