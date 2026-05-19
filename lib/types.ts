/**
 * Frontend TypeScript types that match backend Pydantic schemas
 */

// ============ Articles ============

export type ArticleStatus = 'draft' | 'scheduled' | 'publishing' | 'live' | 'failed';

export interface Article {
  id: string;
  title: string;
  slug: string;
  body: string;
  meta_title: string;
  meta_description: string;
  keywords: string[];
  word_count: number;
  read_time: string;
  seo_score: number | null;
  quality_score: number | null;
  article_type: string;
  audience: string;
  status: ArticleStatus;
  shopify_article_id: string | null;
  shopify_blog_id: string | null;
  shopify_url: string | null;
  published_at: string | null;
  scheduled_at: string | null;
  created_at: string;
  updated_at: string;
  pipeline_run_id: string | null;
}

export interface ArticleListResponse {
  total: number;
  page: number;
  pages: number;
  items: Article[];
}

export interface ArticleUpdate {
  title?: string;
  body?: string;
  meta_title?: string;
  meta_description?: string;
  slug?: string;
  scheduled_at?: string;
}

export interface PublishRequest {
  blog_id: string;
  publish_now: boolean;
  scheduled_at?: string;
  tags?: string[];
}

export interface PublishResult {
  shopify_url: string;
  published_at: string;
}

// ============ Generation ============

export interface GenerateRequest {
  keywords: string[];
  article_type?: string;
  audience?: string;
  word_count?: number;
  angle?: string;
  internal_links?: boolean;
}

export interface QualityScore {
  brand_score: number;
  seo_score: number;
  fact_score: number;
  overall: number;
  feedback: string[];
}

export type SSEEventType = 'progress' | 'article' | 'quality' | 'done' | 'error';

export interface SSEEvent {
  event: SSEEventType;
  data: Record<string, any>;
}

// ============ Keywords ============

export type KeywordPriority = 'high' | 'medium' | 'low';

export interface Keyword {
  id: string;
  text: string;
  priority: KeywordPriority;
  used_count: number;
  last_used?: string;
  created_at: string;
}

export interface KeywordListResponse {
  total: number;
  page: number;
  pages: number;
  items: Keyword[];
}

export interface KeywordCreate {
  text: string;
  priority?: KeywordPriority;
}

export interface KeywordUpdate {
  text?: string;
  priority?: KeywordPriority;
}

// ============ Pipeline ============

export type RunStatus = 'running' | 'success' | 'failed' | 'skipped';

export interface PipelineLog {
  id: string;
  step: string;
  message: string;
  level: string;
  created_at: string;
}

export interface PipelineRun {
  id: string;
  status: RunStatus;
  trigger: string;
  keyword?: string;
  started_at: string;
  completed_at?: string;
  error_msg?: string;
  logs: PipelineLog[];
}

export interface PipelineRunsListResponse {
  total: number;
  items: PipelineRun[];
}

export interface PipelineStatusResponse {
  last_run: PipelineRun | null;
  next_run: string;
  cron_enabled: boolean;
  stats: {
    total_runs: number;
    success_rate: number;
    avg_article_score: number;
    articles_this_week: number;
  };
}

// ============ Brand Settings ============

export interface BrandSettings {
  id: string;
  system_prompt: string;
  voice_guidelines: string;
  forbidden_words: string[];
  updated_at: string;
}

export interface BrandSettingsUpdate {
  system_prompt?: string;
  voice_guidelines?: string;
  forbidden_words?: string[];
}

// ============ Analytics ============

export interface AnalyticsOverview {
  total_articles: number;
  live_articles: number;
  draft_articles: number;
  articles_this_week: number;
  average_seo_score: number;
  average_quality_score: number;
  pipeline_runs: number;
  pipeline_success_rate: number;
  top_keywords: Array<{
    keyword: string;
    uses: number;
  }>;
}

export interface TimelineEntry {
  date: string;
  articles: number;
}

export interface AnalyticsTimeline {
  timeline: TimelineEntry[];
}

// ============ Shopify ============

export interface ShopifyBlog {
  id: string;
  title: string;
  handle: string;
}

// ============ API Responses ============

export interface ApiError {
  detail?: string;
  message?: string;
  status_code?: number;
}

export interface HealthCheckResponse {
  status: string;
  timestamp: string;
  version: string;
  environment: string;
}

// ============ SSE Events ============

export type SSEEventType = 'progress' | 'article' | 'quality' | 'done' | 'error';

export interface SSEProgressEvent {
  event: 'progress';
  data: {
    step: string;
    percent: number;
  };
}

export interface SSEArticleEvent {
  event: 'article';
  data: Article;
}

export interface SSEQualityEvent {
  event: 'quality';
  data: QualityScore;
}

export interface SSEDoneEvent {
  event: 'done';
  data: Article;
}

export interface SSEErrorEvent {
  event: 'error';
  data: {
    message: string;
    code?: string;
  };
}
