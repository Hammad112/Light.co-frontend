'use client';

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Copy, Download, Save, Send, Zap } from 'lucide-react';
import { useGeneratorStore } from '@/lib/store';
import { toast } from 'sonner';
import { PublishDialog } from './publish-dialog';
import { useState } from 'react';
import { motion } from 'framer-motion';

export function ArticlePreviewPanel() {
  const { generatedArticle, isGenerating } = useGeneratorStore();
  const [showPublishDialog, setShowPublishDialog] = useState(false);

  const handleCopyHTML = () => {
    if (!generatedArticle?.content) return;
    navigator.clipboard.writeText(generatedArticle.content);
    toast.success('HTML copied to clipboard');
  };

  const handleCopyMarkdown = () => {
    if (!generatedArticle?.content) return;
    // Simple HTML to Markdown conversion
    let markdown = generatedArticle.content
      .replace(/<h1[^>]*>(.+?)<\/h1>/g, '# $1\n')
      .replace(/<h2[^>]*>(.+?)<\/h2>/g, '## $1\n')
      .replace(/<h3[^>]*>(.+?)<\/h3>/g, '### $1\n')
      .replace(/<p[^>]*>(.+?)<\/p>/g, '$1\n\n')
      .replace(/<strong>(.+?)<\/strong>/g, '**$1**')
      .replace(/<em>(.+?)<\/em>/g, '*$1*')
      .replace(/<[^>]+>/g, '');
    
    navigator.clipboard.writeText(markdown);
    toast.success('Markdown copied to clipboard');
  };

  const handleDownload = () => {
    if (!generatedArticle) return;
    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/html;charset=utf-8,' + encodeURIComponent(generatedArticle.content));
    element.setAttribute('download', `${generatedArticle.slug}.html`);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    toast.success('Article downloaded');
  };

  if (!generatedArticle && !isGenerating) {
    return (
      <Card className="border-0 bg-gradient-to-br from-white to-gray-50 dark:from-slate-800 dark:to-slate-900 h-full flex items-center justify-center shadow-lg">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <motion.div
            className="w-16 h-16 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-4"
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          >
            <Send className="w-8 h-8 text-cyan-600 dark:text-cyan-400" />
          </motion.div>
          <p className="text-slate-900 dark:text-white font-bold text-lg mb-2">
            Ready to generate
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Select keywords and click generate to create your first article
          </p>
        </motion.div>
      </Card>
    );
  }

  if (isGenerating) {
    return (
      <Card className="border-0 bg-gradient-to-br from-white to-gray-50 dark:from-slate-800 dark:to-slate-900 h-full p-6 space-y-6 shadow-lg overflow-hidden">
        <motion.div
          className="space-y-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <h3 className="font-bold text-lg bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            Generating Article...
          </h3>
          <div className="space-y-3">
            {[
              'Initializing brand voice',
              'Structuring SEO outline',
              'Writing clinical copy',
              'Adding biomarker references',
              'Generating meta tags',
            ].map((step, i) => (
              <motion.div
                key={i}
                className="flex items-center gap-3"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <div className="w-5 h-5 rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 animate-pulse" />
                <span className="text-sm text-slate-700 dark:text-slate-300">{step}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
        <div className="space-y-3 pt-4">
          <div className="flex justify-between text-xs font-medium text-slate-600 dark:text-slate-400">
            <span>⚡ Generating...</span>
            <span>45%</span>
          </div>
          <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-3 overflow-hidden">
            <motion.div
              className="h-3 rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"
              initial={{ width: '0%' }}
              animate={{ width: '45%' }}
              transition={{ duration: 1.5 }}
            />
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="border-0 bg-gradient-to-br from-white to-gray-50 dark:from-slate-800 dark:to-slate-900 h-full flex flex-col overflow-hidden shadow-lg">
      {/* SEO Metadata */}
      {generatedArticle && (
        <motion.div
          className="p-6 space-y-5 flex-1 overflow-y-auto"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
        >
          {/* SEO Fields */}
          <div className="space-y-4 pb-4 border-b border-slate-200 dark:border-slate-700">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <span>📄</span> Meta Title
                {generatedArticle.metaTitle.length > 60 && (
                  <span className="text-red-500 text-xs">(too long)</span>
                )}
              </label>
              <p className="text-sm text-slate-900 dark:text-white mt-2 font-medium">{generatedArticle.metaTitle}</p>
              <div className="flex justify-between mt-2">
                <span className="text-xs text-slate-500">{generatedArticle.metaTitle.length}/60</span>
                <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                  generatedArticle.metaTitle.length <= 60
                    ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
                    : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                }`}>
                  {generatedArticle.metaTitle.length <= 60 ? '✓ Optimal' : '✗ Too long'}
                </span>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <span>📝</span> Meta Description
                {generatedArticle.metaDescription.length > 160 && (
                  <span className="text-red-500 text-xs">(too long)</span>
                )}
              </label>
              <p className="text-sm text-slate-900 dark:text-white mt-2">{generatedArticle.metaDescription}</p>
              <div className="flex justify-between mt-2">
                <span className="text-xs text-slate-500">{generatedArticle.metaDescription.length}/160</span>
                <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                  generatedArticle.metaDescription.length <= 160
                    ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
                    : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                }`}>
                  {generatedArticle.metaDescription.length <= 160 ? '✓ Optimal' : '✗ Too long'}
                </span>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <span>🔗</span> URL Slug
              </label>
              <p className="text-sm text-slate-900 dark:text-white mt-2 font-mono bg-slate-100 dark:bg-slate-700/50 p-2 rounded">
                {generatedArticle.slug}
              </p>
            </motion.div>

            <motion.div
              className="grid grid-cols-2 gap-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">⏱️ Read Time</label>
                <p className="text-xl font-bold text-slate-900 dark:text-white mt-2">{generatedArticle.readTime}</p>
                <p className="text-xs text-slate-500 mt-1">minutes</p>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">📊 Word Count</label>
                <p className="text-xl font-bold text-slate-900 dark:text-white mt-2">{generatedArticle.wordCount}</p>
                <p className="text-xs text-slate-500 mt-1">words</p>
              </div>
            </motion.div>
          </div>

          {/* Keywords */}
          {generatedArticle.keywords.length > 0 && (
            <motion.div
              className="space-y-3"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">🎯 Keywords</label>
              <div className="flex gap-2 flex-wrap">
                {generatedArticle.keywords.map((keyword) => (
                  <Badge key={keyword} variant="outline" className="text-xs bg-gradient-to-r from-indigo-100 to-purple-100 dark:from-indigo-900/30 dark:to-purple-900/30 border-indigo-300 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300">
                    {keyword} ~2.1%
                  </Badge>
                ))}
              </div>
            </motion.div>
          )}

          {/* Article Content */}
          <motion.div
            className="pt-4 border-t border-slate-200 dark:border-slate-700"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">📰 Article Content</label>
            <div className="mt-4 prose dark:prose-invert max-w-none text-sm">
              <div
                dangerouslySetInnerHTML={{ __html: generatedArticle.content }}
                className="text-slate-800 dark:text-slate-200 space-y-4"
              />
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Action Bar */}
      {generatedArticle && (
        <motion.div
          className="p-6 border-t border-slate-200 dark:border-slate-700 bg-gradient-to-r from-slate-100 to-slate-50 dark:from-slate-900 dark:to-slate-800 space-y-3"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <div className="flex gap-2 flex-wrap">
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopyHTML}
                className="gap-2 hover:bg-slate-200 dark:hover:bg-slate-700"
              >
                <Copy className="w-4 h-4" />
                Copy HTML
              </Button>
            </motion.div>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopyMarkdown}
                className="gap-2 hover:bg-slate-200 dark:hover:bg-slate-700"
              >
                <Copy className="w-4 h-4" />
                Copy Markdown
              </Button>
            </motion.div>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                variant="outline"
                size="sm"
                onClick={handleDownload}
                className="gap-2 hover:bg-slate-200 dark:hover:bg-slate-700"
              >
                <Download className="w-4 h-4" />
                Download
              </Button>
            </motion.div>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                variant="outline"
                size="sm"
                className="gap-2 hover:bg-slate-200 dark:hover:bg-slate-700"
              >
                <Save className="w-4 h-4" />
                Save Draft
              </Button>
            </motion.div>
          </div>
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button
              onClick={() => setShowPublishDialog(true)}
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white gap-2 font-bold shadow-lg"
            >
              <Send className="w-4 h-4" />
              Publish to Shopify
            </Button>
          </motion.div>
        </motion.div>
      )}

      <PublishDialog
        open={showPublishDialog}
        onOpenChange={setShowPublishDialog}
        article={generatedArticle}
      />
    </Card>
  );
}
