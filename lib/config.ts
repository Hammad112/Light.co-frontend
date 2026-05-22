/* @ts-nocheck */
/**
 * Runtime configuration for frontend
 * These values can be overridden via environment variables or API
 * 
 * Note: TypeScript will warn about process not being defined, but Next.js
 * handles NEXT_PUBLIC_ variables at build time, so this is safe.
 */

const configObject = {
  // API Configuration
  api: {
    // Empty => same-origin relative '/api' paths, proxied to the backend by
    // Next.js rewrites (next.config.mjs). Works in local dev and on Vercel
    // with no env var needed.
    baseUrl: process.env.NEXT_PUBLIC_API_URL ?? '',
    apiKey: process.env.NEXT_PUBLIC_API_KEY || '',
    timeout: 30000,
  },

  // Claude Configuration
  claude: {
    model: process.env.NEXT_PUBLIC_CLAUDE_MODEL || 'claude-sonnet-4-20250514',
  },

  // Shopify Configuration
  shopify: {
    enabled: process.env.NEXT_PUBLIC_ENABLE_SHOPIFY_PUBLISH === 'true',
    storeDomain: process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN || '',
  },

  // Feature Flags
  features: {
    scheduledPublishing: process.env.NEXT_PUBLIC_ENABLE_SCHEDULED_PUBLISHING !== 'false',
    analytics: process.env.NEXT_PUBLIC_ENABLE_ANALYTICS !== 'false',
  },
};

export const config = configObject;

/**
 * Update runtime configuration (called after admin sets values)
 */
export function updateConfig(updates: Partial<typeof config>) {
  Object.assign(config, updates);
}

/**
 * Validate configuration
 */
export function validateConfig(): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (!config.api.baseUrl) {
    errors.push('API URL is required');
  }

  if (!config.api.apiKey) {
    errors.push('API Key is required');
  }

  if (config.shopify.enabled && !config.shopify.storeDomain) {
    errors.push('Shopify Store Domain is required when Shopify publishing is enabled');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
