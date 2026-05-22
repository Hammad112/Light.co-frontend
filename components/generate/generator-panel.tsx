'use client';

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Sparkles, Zap } from 'lucide-react';
import { useGeneratorStore } from '@/lib/store';
import { useState } from 'react';
import { generationApi } from '@/lib/api';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

const KEYWORDS = [
  'visceral fat',
  'metabolic age',
  'body composition',
  'muscle mass',
  'ectopic fat',
  'inflammation markers',
  'body fat percentage',
  'metabolic rate',
  'insulin resistance',
  'DEXA scan alternative',
  'body scanner home',
  'smart scale vs DEXA',
  'how to reduce visceral fat',
  'improve metabolic health',
  'body recomposition',
  'GLP-1 and body fat',
  'metabolic risk',
  'bioimpedance accuracy',
  'lean mass tracking',
  'waist-to-height ratio',
  'obesity biomarkers',
  'cellular health score',
  'biological age',
  'fat-free mass index',
  'InBody vs DEXA',
  'Withings body scan',
  'home health monitoring',
  'weight loss plateau',
  'visceral fat reduction',
  'type 2 diabetes risk',
];

export function GeneratorPanel() {
  const { selectedKeywords, setSelectedKeywords, setIsGenerating, generatedArticle } = useGeneratorStore();

  const [articleType, setArticleType] = useState<string>('educational');
  const [audience, setAudience] = useState<string>('consumers');
  const [wordCount, setWordCount] = useState<string>('1200');
  const [angle, setAngle] = useState<string>('');
  const [internalLinks, setInternalLinks] = useState<boolean>(true);
  const [schemaMarkup, setSchemaMarkup] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState(false);

  const handleKeywordToggle = (keyword: string) => {
    setSelectedKeywords(
      selectedKeywords.includes(keyword)
        ? selectedKeywords.filter((k) => k !== keyword)
        : [...selectedKeywords, keyword].slice(0, 3)
    );
  };

  const handleGenerate = async () => {
    if (selectedKeywords.length === 0) {
      toast.error('Please select at least one keyword');
      return;
    }

    setIsLoading(true);
    setIsGenerating(true);
    useGeneratorStore.setState({ generatedArticle: null, qualityScore: null });

    try {
      // Backend GenerateRequest expects snake_case fields.
      const request = {
        keywords: selectedKeywords,
        article_type: articleType,
        audience: audience,
        word_count: parseInt(wordCount),
        angle: angle || undefined,
        internal_links: internalLinks,
      };

      let quality = null;
      const article = await generationApi.generate(request, {
        onProgress: (p) => console.log('[generate] progress:', p),
        onQuality: (q) => {
          quality = q;
        },
        onError: (e) => console.error('[generate] error:', e),
      });

      useGeneratorStore.setState({
        generatedArticle: article,
        qualityScore: quality,
      });
      toast.success('Article generated successfully!');
    } catch (error: any) {
      console.error('[generate] error:', error);
      toast.error(error?.message || 'Failed to generate article.');
    } finally {
      setIsLoading(false);
      setIsGenerating(false);
    }
  };

  return (
    <Card className="border-0 bg-gradient-to-br from-white to-gray-50 dark:from-slate-800 dark:to-slate-900 h-full overflow-y-auto shadow-lg">
      <div className="p-6 space-y-8">
        {/* Keyword Pool */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-lg bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent">
                Keyword Pool
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                Select up to 3 primary keywords
              </p>
            </div>
            <motion.span
              className="text-xs font-bold px-3 py-1 rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 text-white"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
            >
              {selectedKeywords.length}/3
            </motion.span>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {KEYWORDS.map((keyword, idx) => (
              <motion.button
                key={keyword}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: idx * 0.02 }}
                onClick={() => handleKeywordToggle(keyword)}
                className={`px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  selectedKeywords.includes(keyword)
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md'
                    : 'border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:border-cyan-400 hover:shadow-sm'
                }`}
              >
                {keyword}
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Article Settings */}
        <motion.div
          className="space-y-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <h3 className="font-bold text-lg bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            Article Settings
          </h3>

          <div>
            <Label className="text-sm font-medium text-zinc-900 dark:text-white mb-2 block">
              Article Type
            </Label>
            <Select value={articleType} onValueChange={setArticleType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="educational">Educational deep-dive</SelectItem>
                <SelectItem value="comparison">Comparison vs competitor</SelectItem>
                <SelectItem value="how-to">How-to guide</SelectItem>
                <SelectItem value="science">Science explainer</SelectItem>
                <SelectItem value="use-case">Product use case</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-sm font-medium text-zinc-900 dark:text-white mb-2 block">
              Target Audience
            </Label>
            <Select value={audience} onValueChange={setAudience}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="consumers">Health-conscious consumers</SelectItem>
                <SelectItem value="biohackers">Biohackers</SelectItem>
                <SelectItem value="athletes">Fitness athletes</SelectItem>
                <SelectItem value="patients">Metabolic risk patients</SelectItem>
                <SelectItem value="wellness">General wellness</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-sm font-medium text-zinc-900 dark:text-white mb-2 block">
              Word Count
            </Label>
            <Select value={wordCount} onValueChange={setWordCount}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="800">800 words</SelectItem>
                <SelectItem value="1200">1200 words</SelectItem>
                <SelectItem value="1600">1600 words</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-sm font-medium text-zinc-900 dark:text-white mb-2 block">
              Custom Angle (Optional)
            </Label>
            <Textarea
              placeholder="Any specific angle or talking points?"
              value={angle}
              onChange={(e) => setAngle(e.target.value)}
              className="min-h-20 text-sm"
            />
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-100 dark:bg-slate-700/50">
              <Label className="text-sm font-medium text-slate-900 dark:text-white cursor-pointer">
                Internal Links
              </Label>
              <Switch checked={internalLinks} onCheckedChange={setInternalLinks} />
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-100 dark:bg-slate-700/50">
              <Label className="text-sm font-medium text-slate-900 dark:text-white cursor-pointer">
                FAQ Schema Markup
              </Label>
              <Switch checked={schemaMarkup} onCheckedChange={setSchemaMarkup} />
            </div>
          </div>
        </motion.div>

        {/* Generate Button */}
        <motion.div
          className="space-y-3 sticky bottom-0 pt-4 border-t border-slate-200 dark:border-slate-700 bg-gradient-to-b from-transparent to-white dark:to-slate-900"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button
              onClick={handleGenerate}
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white gap-2 font-bold shadow-lg"
              size="lg"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin">
                    <Zap className="w-4 h-4" />
                  </div>
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Generate with Claude
                </>
              )}
            </Button>
          </motion.div>
          <p className="text-xs text-slate-600 dark:text-slate-400 text-center font-medium">
            Powered by Claude Haiku 4.5 · ~25 sec
          </p>
        </motion.div>
      </div>
    </Card>
  );
}
