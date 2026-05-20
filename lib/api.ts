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
      params: { page, limit },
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
 * Article Generation API with SSE streaming
 */
export const generationApi = {
  /**
   * Generate article with Server-Sent Events streaming
   * @param request Generation request parameters
   * @param onProgress Callback for progress events
   * @param onArticle Callback when article is generated
   * @param onQuality Callback when quality score is received
   */
  generate: async (
    request: GenerateRequest,
    callbacks?: {
      onProgress?: (data: { step: string; percent: number }) => void;
      onArticle?: (article: Article) => void;
      onQuality?: (score: QualityScore) => void;
      onError?: (error: string) => void;
    }
  ): Promise<Article> => {
    return new Promise((resolve, reject) => {
      const apiKey = config.api.apiKey;
      if (!apiKey) {
        reject(new Error('API Key is required for generation'));
        return;
      }

      const eventSource = new EventSource(
        `${config.api.baseUrl}/api/generate`,
        {
          // EventSource doesn't support headers in standard way
          // We'll use fetch with ResponseType.stream instead
        }
      );

      // Use fetch with proper streaming instead of EventSource
      const controller = new AbortController();

      fetch(`${config.api.baseUrl}/api/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
        },
        body: JSON.stringify(request),
        signal: controller.signal,
      })
        .then((response) => {
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
          }

          if (!response.body) {
            throw new Error('No response body');
          }

          const reader = response.body.getReader();
          const decoder = new TextDecoder();
          let buffer = '';

          const readStream = async () => {
            try {
              while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split('\n');

                // Keep last incomplete line in buffer
                buffer = lines.pop() || '';

                for (const line of lines) {
                  if (line.startsWith('data: ')) {
                    try {
                      const eventData = JSON.parse(line.substring(6));
                      const event = eventData.event as SSEEventType;

                      switch (event) {
                        case 'progress':
                          callbacks?.onProgress?.(eventData.data);
                          break;
                        case 'article':
                          callbacks?.onArticle?.(eventData.data);
                          break;
                        case 'quality':
                          callbacks?.onQuality?.(eventData.data);
                          break;
                        case 'done':
                          resolve(eventData.data);
                          break;
                        case 'error':
                          callbacks?.onError?.(eventData.data.message);
                          reject(new Error(eventData.data.message));
                          break;
                      }
                    } catch (e) {
                      console.error('Failed to parse event:', e);
                    }
                  }
                }
              }
            } catch (error) {
              if (error instanceof Error && error.name !== 'AbortError') {
                callbacks?.onError?.(error.message);
                reject(error);
              }
            }
          };

          readStream();
        })
        .catch((error) => {
          callbacks?.onError?.(error.message);
          reject(error);
        });
    });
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
 * Shopify API
 */
export const shopifyApi = {
  /**
   * This endpoint would need to be added to the backend if needed
   * For now, publishing is done through articlesApi.publish()
   */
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

/**
 * Shopify API
 */
export const shopifyApi = {
  /**
   * This endpoint would need to be added to the backend if needed
   * For now, publishing is done through articlesApi.publish()
   */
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
  },
};

// Shopify API
export const shopifyApi = {
  listBlogs: async () => {
    const { data } = await apiClient.get<ShopifyBlog[]>('/api/shopify/blogs');
    return data;
  },
};

export default apiClient;
