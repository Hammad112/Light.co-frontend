'use client';

import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { Eye, Edit, Trash2 } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { articlesApi } from '@/lib/api';
import { Article } from '@/lib/types';

const statusColors: Record<string, { bg: string; text: string }> = {
  draft: { bg: 'bg-zinc-100 dark:bg-zinc-800', text: 'text-zinc-700 dark:text-zinc-300' },
  scheduled: { bg: 'bg-amber-100 dark:bg-amber-900', text: 'text-amber-700 dark:text-amber-300' },
  live: { bg: 'bg-green-100 dark:bg-green-900', text: 'text-green-700 dark:text-green-300' },
};

export function RecentArticlesTable() {
  const { data: articles = [], isLoading } = useQuery({
    queryKey: ['articles'],
    queryFn: () => articlesApi.list(1, 10),
    refetchInterval: 30000,
  });

  if (isLoading) {
    return (
      <Card className="border border-zinc-200 dark:border-zinc-800">
        <div className="p-6 space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex justify-between items-center">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-20" />
            </div>
          ))}
        </div>
      </Card>
    );
  }

  if (articles.length === 0) {
    return (
      <Card className="border border-zinc-200 dark:border-zinc-800">
        <div className="p-12 text-center">
          <p className="text-zinc-500 dark:text-zinc-400 mb-2">No articles yet</p>
          <p className="text-sm text-zinc-400 dark:text-zinc-500">
            Create your first article to see it here
          </p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="border border-zinc-200 dark:border-zinc-800 overflow-hidden">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-b border-zinc-200 dark:border-zinc-800">
              <TableHead className="text-zinc-700 dark:text-zinc-300">Title</TableHead>
              <TableHead className="text-zinc-700 dark:text-zinc-300">Keywords</TableHead>
              <TableHead className="text-zinc-700 dark:text-zinc-300">SEO Score</TableHead>
              <TableHead className="text-zinc-700 dark:text-zinc-300">Status</TableHead>
              <TableHead className="text-zinc-700 dark:text-zinc-300">Published</TableHead>
              <TableHead className="text-zinc-700 dark:text-zinc-300 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {articles.map((article: Article) => (
              <TableRow
                key={article.id}
                className="border-b border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900/50"
              >
                <TableCell className="font-medium text-zinc-900 dark:text-white max-w-xs truncate">
                  {article.title}
                </TableCell>
                <TableCell className="text-sm text-zinc-600 dark:text-zinc-400">
                  <div className="flex gap-1 flex-wrap">
                    {article.keywords.slice(0, 2).map((kw) => (
                      <span key={kw} className="text-xs bg-zinc-100 dark:bg-zinc-800 px-2 py-1 rounded">
                        {kw}
                      </span>
                    ))}
                    {article.keywords.length > 2 && (
                      <span className="text-xs text-zinc-500 dark:text-zinc-400">
                        +{article.keywords.length - 2}
                      </span>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <div className="w-full bg-zinc-200 dark:bg-zinc-800 rounded-full h-2 max-w-xs">
                      <div
                        className="bg-green-500 h-2 rounded-full"
                        style={{ width: `${article.seoScore}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium text-zinc-900 dark:text-white min-w-fit">
                      {article.seoScore}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge
                    variant="outline"
                    className={`${statusColors[article.status].bg} ${statusColors[article.status].text} border-0`}
                  >
                    {article.status.charAt(0).toUpperCase() + article.status.slice(1)}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm text-zinc-600 dark:text-zinc-400">
                  {article.publishedDate
                    ? new Date(article.publishedDate).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })
                    : '—'}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button variant="ghost" size="sm" className="w-8 h-8 p-0">
                      <Eye className="w-4 h-4 text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300" />
                    </Button>
                    <Button variant="ghost" size="sm" className="w-8 h-8 p-0">
                      <Edit className="w-4 h-4 text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300" />
                    </Button>
                    <Button variant="ghost" size="sm" className="w-8 h-8 p-0">
                      <Trash2 className="w-4 h-4 text-red-500 hover:text-red-700 dark:hover:text-red-400" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}
