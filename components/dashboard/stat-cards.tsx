'use client';

import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { TrendingUp, TrendingDown, Sparkles } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '@/lib/api';
import { motion } from 'framer-motion';

export function StatCards() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => dashboardApi.getStats(),
    refetchInterval: 30000,
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="p-6">
            <Skeleton className="h-4 w-24 mb-4" />
            <Skeleton className="h-8 w-12 mb-2" />
            <Skeleton className="h-4 w-16" />
          </Card>
        ))}
      </div>
    );
  }

  const statsList = [
    {
      label: 'Articles Published',
      value: stats?.articlesPublishedThisMonth || 0,
      metric: '(This month)',
      trend: stats?.trend?.articlesPublished,
      gradient: 'from-indigo-500 to-purple-600',
      icon: '📝',
    },
    {
      label: 'Avg SEO Score',
      value: stats?.avgSeoScore || 0,
      metric: '/100',
      trend: stats?.trend?.seoScore,
      isScore: true,
      gradient: 'from-pink-500 to-rose-600',
      icon: '📊',
    },
    {
      label: 'Shopify Posts Live',
      value: stats?.shopifyPostsLive || 0,
      metric: 'posts',
      gradient: 'from-cyan-500 to-blue-600',
      icon: '🛍️',
    },
    {
      label: 'Keywords Tracked',
      value: stats?.keywordsTracked || 0,
      metric: 'active',
      gradient: 'from-amber-500 to-orange-600',
      icon: '🎯',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {statsList.map((stat, index) => {
        const hasPositiveTrend = stat.trend && stat.trend > 0;

        return (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
          >
            <Card className="p-6 border border-transparent bg-gradient-to-br from-white to-gray-50 dark:from-slate-800 dark:to-slate-900 hover:shadow-lg transition-all duration-300 relative overflow-hidden group cursor-pointer">
              {/* Gradient border effect */}
              <div className={`absolute inset-0 bg-gradient-to-br ${stat.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-300`} />
              
              {/* Animated background accent */}
              <div className={`absolute -top-20 -right-20 w-40 h-40 bg-gradient-to-br ${stat.gradient} opacity-0 group-hover:opacity-10 rounded-full blur-3xl transition-opacity duration-300`} />

              <div className="relative z-10">
                <div className="flex items-start justify-between mb-4">
                  <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                    {stat.label}
                  </p>
                  <div className="text-2xl">{stat.icon}</div>
                </div>

                <div className="flex items-end justify-between">
                  <div>
                    <motion.p
                      className={`text-4xl font-bold bg-gradient-to-r ${stat.gradient} bg-clip-text text-transparent`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.6, delay: index * 0.1 + 0.2 }}
                    >
                      {typeof stat.value === 'number'
                        ? stat.value.toFixed(stat.isScore ? 0 : 0)
                        : stat.value}
                    </motion.p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 font-medium">
                      {stat.metric}
                    </p>
                  </div>
                  {stat.trend !== undefined && (
                    <motion.div
                      className={`flex items-center gap-1 px-3 py-1 rounded-full ${
                        hasPositiveTrend
                          ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
                          : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                      }`}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ duration: 0.4, delay: index * 0.1 + 0.3 }}
                    >
                      {hasPositiveTrend ? (
                        <TrendingUp className="w-4 h-4" />
                      ) : (
                        <TrendingDown className="w-4 h-4" />
                      )}
                      <span className="text-xs font-bold">
                        {Math.abs(stat.trend).toFixed(1)}%
                      </span>
                    </motion.div>
                  )}
                </div>
              </div>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}
