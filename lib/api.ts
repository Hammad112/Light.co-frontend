/**
 * API client with full backend integration
 * Properly handles authentication, SSE streaming, and error handling
 */

import axios, { AxiosInstance, AxiosError } from 'axios';
import { config } from './config';
import {
  Article,
  ArticleListResponse,
  ArticleUpdate,
  PublishRequest,
  PublishResult,
  GenerateRequest,
  QualityScore,
  SSEEventType,
  Keyword,
  KeywordListResponse,
  KeywordCreate,
  KeywordUpdate,
  PipelineRun,
  PipelineRunsListResponse,
  PipelineStatusResponse,
  PipelineLog,
  BrandSettings,
  BrandSettingsUpdate,
  AnalyticsOverview,
  AnalyticsTimeline,
  ShopifyBlog,
  ApiError,
  HealthCheckResponse,
} from './types';

/**
 * Create axios instance with proper configuration
 */
function createApiClient(): AxiosInstance {
  const client = axios.create({
    baseURL: config.api.baseUrl,
    timeout: config.api.timeout,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // Add API key to all requests
  client.interceptors.request.use((cfg) => {
    if (config.api.apiKey) {
      cfg.headers['x-api-key'] = config.api.apiKey;
    }
    return cfg;
  });

  // Handle errors
  client.interceptors.response.use(
    (response) => response,
    (error: AxiosError<ApiError>) => {
      const message = error.response?.data?.detail || error.message;
      console.error('API Error:', message);
      throw new Error(message);
    }
  );

  return client;
}

let apiClient: AxiosInstance | null = null;

/**
 * Get or create API client
 */
function getApiClient(): AxiosInstance {
  if (!apiClient) {
    apiClient = createApiClient();
  }
  return apiClient;
}

/**
 * Reset API client (call when config changes)
 */
export function resetApiClient(): void {
  apiClient = null;
}

/**
 * Health check endpoint (no auth required)
 */
export async function healthCheck(): Promise<HealthCheckResponse> {
  const client = axios.create({ baseURL: config.api.baseUrl });
  const { data } = await client.get<HealthCheckResponse>('/health');
  return data;
}

/**
 * Articles API
 */
export const articlesApi = {
  /**
   * List articles with pagination
   */
  list: async (page = 1, limit = 10): Promise<ArticleListResponse> => {
    const client = getApiClient();
    const { data } = await client.get<ArticleListResponse>('/api/articles', {
      params: { page, page_size: limit },
    });
    return data;
  },

  /**
   * Get single article
   */
  get: async (id: string): Promise<Article> => {
    const client = getApiClient();
    const { data } = await client.get<Article>(`/api/articles/${id}`);
    return data;
  },

  /**
   * Update article
   */
  update: async (id: string, updates: ArticleUpdate): Promise<Article> => {
    const client = getApiClient();
    const { data } = await client.patch<Article>(`/api/articles/${id}`, updates);
    return data;
  },

  /**
   * Delete (soft delete) article
   */
  delete: async (id: string): Promise<void> => {
    const client = getApiClient();
    await client.delete(`/api/articles/${id}`);
  },

  /**
   * Publish article to Shopify
   */
  publish: async (id: string, request: PublishRequest): Promise<PublishResult> => {
    const client = getApiClient();
    const { data } = await client.post<PublishResult>(
      `/api/articles/${id}/publish`,
      request
    );
    return data;
  },
};

/**
 * Article Generation API with SSE streaming.
 *
 * Consumes the backend's SSE events: progress | streaming | quality | complete | error.
 * Resolves with the `complete` event payload (the full generated article).
 */
export const generationApi = {
  generate: async (
    request: GenerateRequest,
    callbacks?: {
      onProgress?: (data: any) => void;
      onStreaming?: (data: { chunk: string }) => void;
      onQuality?: (score: QualityScore) => void;
      onError?: (error: string) => void;
    }
  ): Promise<any> => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (config.api.apiKey) {
      headers['x-api-key'] = config.api.apiKey;
    }

    const response = await fetch(`${config.api.baseUrl}/api/generate`, {
      method: 'POST',
      headers,
      body: JSON.stringify(request),
    });

    if (!response.ok || !response.body) {
      throw new Error(`Generation request failed (HTTP ${response.status})`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let result: any = null;
    let errorMsg: string | null = null;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        let evt: any;
        try {
          evt = JSON.parse(line.slice(6));
        } catch {
          continue;
        }
        switch (evt.event) {
          case 'progress':
            callbacks?.onProgress?.(evt.data);
            break;
          case 'streaming':
            callbacks?.onStreaming?.(evt.data);
            break;
          case 'quality':
            callbacks?.onQuality?.(evt.data);
            break;
          case 'complete':
            result = evt.data;
            break;
          case 'error':
            errorMsg = evt.data?.message || 'Generation failed';
            callbacks?.onError?.(errorMsg);
            break;
        }
      }
    }

    if (errorMsg) throw new Error(errorMsg);
    if (!result) throw new Error('Generation ended without a result');
    return result;
  },
};

/**
 * Keywords API
 */
export const keywordsApi = {
  /**
   * List keywords with pagination
   */
  list: async (page = 1, limit = 20, priority?: string): Promise<KeywordListResponse> => {
    const client = getApiClient();
    const { data } = await client.get<KeywordListResponse>('/api/keywords', {
      params: { page, limit, ...(priority && { priority }) },
    });
    return data;
  },

  /**
   * Get single keyword
   */
  get: async (id: string): Promise<Keyword> => {
    const client = getApiClient();
    const { data } = await client.get<Keyword>(`/api/keywords/${id}`);
    return data;
  },

  /**
   * Create keyword
   */
  create: async (keyword: KeywordCreate): Promise<Keyword> => {
    const client = getApiClient();
    const { data } = await client.post<Keyword>('/api/keywords', keyword);
    return data;
  },

  /**
   * Update keyword
   */
  update: async (id: string, updates: KeywordUpdate): Promise<Keyword> => {
    const client = getApiClient();
    const { data } = await client.patch<Keyword>(`/api/keywords/${id}`, updates);
    return data;
  },

  /**
   * Delete keyword
   */
  delete: async (id: string): Promise<void> => {
    const client = getApiClient();
    await client.delete(`/api/keywords/${id}`);
  },
};

/**
 * Pipeline API
 */
export const pipelineApi = {
  /**
   * Get pipeline status
   */
  getStatus: async (): Promise<PipelineStatusResponse> => {
    const client = getApiClient();
    const { data } = await client.get<PipelineStatusResponse>('/api/pipeline/status');
    return data;
  },

  /**
   * Trigger manual pipeline run
   */
  run: async (): Promise<{ message: string; run_id: string }> => {
    const client = getApiClient();
    const { data } = await client.post('/api/pipeline/run', {});
    return data;
  },

  /**
   * List recent pipeline runs
   */
  listRuns: async (limit = 50): Promise<PipelineRunsListResponse> => {
    const client = getApiClient();
    const { data } = await client.get<PipelineRunsListResponse>('/api/pipeline/runs', {
      params: { limit },
    });
    return data;
  },

  /**
   * Get logs for specific run
   */
  getLogs: async (runId: string): Promise<PipelineLog[]> => {
    const client = getApiClient();
    const { data } = await client.get<PipelineLog[]>(`/api/pipeline/runs/${runId}/logs`);
    return data;
  },
};

/**
 * Brand Settings API
 */
export const brandApi = {
  /**
   * Get brand settings
   */
  getSettings: async (): Promise<BrandSettings> => {
    const client = getApiClient();
    const { data } = await client.get<BrandSettings>('/api/brand');
    return data;
  },

  /**
   * Update brand settings
   */
  updateSettings: async (updates: BrandSettingsUpdate): Promise<BrandSettings> => {
    const client = getApiClient();
    const { data } = await client.put<BrandSettings>('/api/brand', updates);
    return data;
  },
};

/**
 * Analytics API
 */
export const analyticsApi = {
  /**
   * Get analytics overview
   */
  getOverview: async (): Promise<AnalyticsOverview> => {
    const client = getApiClient();
    const { data } = await client.get<AnalyticsOverview>('/api/analytics/overview');
    return data;
  },

  getTimeline: async (days = 30): Promise<AnalyticsTimeline> => {
    const client = getApiClient();
    const { data } = await client.get<AnalyticsTimeline>('/api/analytics/timeline', {
      params: { days },
    });
    return data;
  },
};

/**
 * Dashboard API
 */
export const dashboardApi = {
  /**
   * Get dashboard statistics
   */
  getStats: async () => {
    const client = getApiClient();
    const { data } = await client.get('/api/dashboard/stats');
    return data;
  },
};

/**
 * Shopify API
 */
export const shopifyApi = {
  /**
   * List Shopify blogs
   */
  listBlogs: async () => {
    const client = getApiClient();
    const { data } = await client.get<ShopifyBlog[]>('/api/shopify/blogs');
    return data;
  },
};

/**
 * Utility: Create setup instructions for configuration
 */
export const setupApi = {
  /**
   * Get configuration requirements
   */
  getRequirements: () => {
    return {
      apiKey: !config.api.apiKey,
      shopifyDomain: config.shopify.enabled && !config.shopify.storeDomain,
      claudeModel: !config.claude.model,
    };
  },

  /**
   * Validate that all required configs are set
   */
  canProceed: () => {
    const requirements = setupApi.getRequirements();
    return !Object.values(requirements).some((required) => required);
  },
};

export default apiClient;
