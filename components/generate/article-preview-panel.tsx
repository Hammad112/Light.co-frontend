'use client';

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Copy, Download, Save, Send } from 'lucide-react';
import { useGeneratorStore } from '@/lib/store';
import { toast } from 'sonner';
import { PublishDialog } from './publish-dialog';
import { useState } from 'react';
import { motion } from 'framer-motion';

export function ArticlePreviewPanel() {
  const { generatedArticle, qualityScore, isGenerating } = useGeneratorStore();
  const [showPublishDialog, setShowPublishDialog] = useState(false);

  const handleCopyHTML = () => {
    if (!generatedArticle?.body) return;
    navigator.clipboard.writeText(generatedArticle.body);
    toast.success('HTML copied to clipboard');
  };

  const handleCopyMarkdown = () => {
    if (!generatedArticle?.body) return;
    const markdown = generatedArticle.body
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
    if (!generatedArticle?.body) return;
    const element = document.createElement('a');
    element.setAttribute(
      'href',
      'data:text/html;charset=utf-8,' + encodeURIComponent(generatedArticle.body)
    );
    element.setAttribute('download', `${generatedArticle.slug || 'article'}.html`);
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
        <motion.div className="space-y-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <h3 className="font-bold text-lg bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            Generating Article...
          </h3>
          <div className="space-y-3">
            {[
              'Initializing brand voice',
              'Structuring SEO outline',
              'Writing clinical copy',
              'Adding biomarker references',
              'Scoring quality',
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
            <span>⚡ Generating with Claude...</span>
          </div>
          <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-3 overflow-hidden">
            <motion.div
              className="h-3 rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"
              initial={{ width: '5%' }}
              animate={{ width: ['5%', '90%'] }}
              transition={{ duration: 25, ease: 'easeOut' }}
            />
          </div>
        </div>
      </Card>
    );
  }

  // Null-safe derived values (backend Article uses snake_case fields).
  const metaTitle = generatedArticle?.meta_title || '';
  const metaDescription = generatedArticle?.meta_description || '';
  const keywords = generatedArticle?.keywords || [];
  const body = generatedArticle?.body || '';
  const wordCount = generatedArticle?.word_count || 0;
  const readTime = Math.max(1, Math.ceil(wordCount / 200));

  const scoreCards = [
    { label: 'Brand', value: qualityScore?.brand_score },
    { label: 'SEO', value: qualityScore?.seo_score ?? generatedArticle?.seo_score },
    { label: 'Facts', value: qualityScore?.fact_score },
    { label: 'Overall', value: qualityScore?.overall ?? generatedArticle?.quality_score },
  ];
  const hasScores = qualityScore != null || generatedArticle?.quality_score != null;

  return (
    <Card className="border-0 bg-gradient-to-br from-white to-gray-50 dark:from-slate-800 dark:to-slate-900 h-full flex flex-col overflow-hidden shadow-lg">
      {generatedArticle && (
        <motion.div
          className="p-6 space-y-5 flex-1 overflow-y-auto"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
        >
          {/* Quality Score */}
          {hasScores && (
            <div className="space-y-3 pb-4 border-b border-slate-200 dark:border-slate-700">
              <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                ✨ Quality Score
              </label>
              <div className="grid grid-cols-4 gap-2">
                {scoreCards.map((s) => (
                  <div
                    key={s.label}
                    className="text-center p-3 rounded-lg bg-slate-100 dark:bg-slate-700/50"
                  >
                    <p className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                      {s.value != null ? Math.round(s.value) : '—'}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{s.label}</p>
                  </div>
                ))}
              </div>
              {qualityScore?.feedback && qualityScore.feedback.length > 0 && (
                <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-400 list-disc pl-4">
                  {qualityScore.feedback.slice(0, 4).map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* SEO Fields */}
          <div className="space-y-4 pb-4 border-b border-slate-200 dark:border-slate-700">
            <div>
              <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <span>📄</span> Meta Title
              </label>
              <p className="text-sm text-slate-900 dark:text-white mt-2 font-medium">
                {metaTitle || '—'}
              </p>
              <div className="flex justify-between mt-2">
                <span className="text-xs text-slate-500">{metaTitle.length}/60</span>
                <span
                  className={`px-2 py-0.5 rounded text-xs font-bold ${
                    metaTitle.length > 0 && metaTitle.length <= 60
                      ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
                      : 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'
                  }`}
                >
                  {metaTitle.length > 0 && metaTitle.length <= 60 ? '✓ Optimal' : 'Check length'}
                </span>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <span>📝</span> Meta Description
              </label>
              <p className="text-sm text-slate-900 dark:text-white mt-2">
                {metaDescription || '—'}
              </p>
              <div className="flex justify-between mt-2">
                <span className="text-xs text-slate-500">{metaDescription.length}/160</span>
                <span
                  className={`px-2 py-0.5 rounded text-xs font-bold ${
                    metaDescription.length > 0 && metaDescription.length <= 160
                      ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
                      : 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'
                  }`}
                >
                  {metaDescription.length > 0 && metaDescription.length <= 160
                    ? '✓ Optimal'
                    : 'Check length'}
                </span>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <span>🔗</span> URL Slug
              </label>
              <p className="text-sm text-slate-900 dark:text-white mt-2 font-mono bg-slate-100 dark:bg-slate-700/50 p-2 rounded break-all">
                {generatedArticle.slug || '—'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                  ⏱️ Read Time
                </label>
                <p className="text-xl font-bold text-slate-900 dark:text-white mt-2">{readTime}</p>
                <p className="text-xs text-slate-500 mt-1">minutes</p>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                  📊 Word Count
                </label>
                <p className="text-xl font-bold text-slate-900 dark:text-white mt-2">{wordCount}</p>
                <p className="text-xs text-slate-500 mt-1">words</p>
              </div>
            </div>
          </div>

          {/* Keywords */}
          {keywords.length > 0 && (
            <div className="space-y-3">
              <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                🎯 Keywords
              </label>
              <div className="flex gap-2 flex-wrap">
                {keywords.map((keyword) => (
                  <Badge
                    key={keyword}
                    variant="outline"
                    className="text-xs bg-gradient-to-r from-indigo-100 to-purple-100 dark:from-indigo-900/30 dark:to-purple-900/30 border-indigo-300 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300"
                  >
                    {keyword}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Article Content */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
            <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
              📰 Article Content
            </label>
            <div className="mt-4 prose dark:prose-invert max-w-none text-sm">
              <div
                dangerouslySetInnerHTML={{ __html: body }}
                className="text-slate-800 dark:text-slate-200 space-y-4"
              />
            </div>
          </div>
        </motion.div>
      )}

      {/* Action Bar */}
      {generatedArticle && (
        <div className="p-6 border-t border-slate-200 dark:border-slate-700 bg-gradient-to-r from-slate-100 to-slate-50 dark:from-slate-900 dark:to-slate-800 space-y-3">
          <div className="flex gap-2 flex-wrap">
            <Button variant="outline" size="sm" onClick={handleCopyHTML} className="gap-2">
              <Copy className="w-4 h-4" />
              Copy HTML
            </Button>
            <Button variant="outline" size="sm" onClick={handleCopyMarkdown} className="gap-2">
              <Copy className="w-4 h-4" />
              Copy Markdown
            </Button>
            <Button variant="outline" size="sm" onClick={handleDownload} className="gap-2">
              <Download className="w-4 h-4" />
              Download
            </Button>
            <Button variant="outline" size="sm" className="gap-2">
              <Save className="w-4 h-4" />
              Save Draft
            </Button>
          </div>
          <Button
            onClick={() => setShowPublishDialog(true)}
            className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white gap-2 font-bold shadow-lg"
          >
            <Send className="w-4 h-4" />
            Publish to Shopify
          </Button>
        </div>
      )}

      <PublishDialog
        open={showPublishDialog}
        onOpenChange={setShowPublishDialog}
        article={generatedArticle}
      />
    </Card>
  );
}
