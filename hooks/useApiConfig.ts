/**
 * Hook for managing API configuration and authentication
 * Allows runtime configuration of API key, Shopify settings, etc.
 */

'use client';

import { useCallback, useEffect, useState } from 'react';
import { config, updateConfig, validateConfig } from '@/lib/config';
import { resetApiClient, healthCheck } from '@/lib/api';

export interface ConfigState {
  apiKey: string;
  apiUrl: string;
  shopifyDomain: string;
  claudeModel: string;
  isConfigured: boolean;
  isValidating: boolean;
  error: string | null;
}

/**
 * Hook to manage configuration
 */
export function useApiConfig() {
  const [state, setState] = useState<ConfigState>({
    apiKey: config.api.apiKey,
    apiUrl: config.api.baseUrl,
    shopifyDomain: config.shopify.storeDomain,
    claudeModel: config.claude.model,
    isConfigured: validateConfig().valid,
    isValidating: false,
    error: null,
  });

  /**
   * Update API configuration
   */
  const setConfig = useCallback(
    (updates: {
      apiKey?: string;
      apiUrl?: string;
      shopifyDomain?: string;
      claudeModel?: string;
    }) => {
      // Update global config
      const newConfig = { ...config };
      if (updates.apiKey) {
        newConfig.api.apiKey = updates.apiKey;
        resetApiClient();
      }
      if (updates.apiUrl) {
        newConfig.api.baseUrl = updates.apiUrl;
        resetApiClient();
      }
      if (updates.shopifyDomain) {
        newConfig.shopify.storeDomain = updates.shopifyDomain;
      }
      if (updates.claudeModel) {
        newConfig.claude.model = updates.claudeModel;
      }

      updateConfig(newConfig);

      // Update state
      setState((prev) => ({
        ...prev,
        apiKey: updates.apiKey ?? prev.apiKey,
        apiUrl: updates.apiUrl ?? prev.apiUrl,
        shopifyDomain: updates.shopifyDomain ?? prev.shopifyDomain,
        claudeModel: updates.claudeModel ?? prev.claudeModel,
        isConfigured: validateConfig().valid,
      }));
    },
    []
  );

  /**
   * Validate connection to backend
   */
  const testConnection = useCallback(async () => {
    setState((prev) => ({ ...prev, isValidating: true, error: null }));

    try {
      const result = await healthCheck();
      setState((prev) => ({
        ...prev,
        isValidating: false,
        error: null,
      }));
      return true;
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Connection failed';
      setState((prev) => ({
        ...prev,
        isValidating: false,
        error: errorMsg,
      }));
      return false;
    }
  }, []);

  /**
   * Load configuration from localStorage
   */
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('light-config');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setConfig(parsed);
        } catch (e) {
          console.error('Failed to load saved config:', e);
        }
      }
    }
  }, [setConfig]);

  /**
   * Save configuration to localStorage
   */
  const saveConfig = useCallback(
    (
      configs: {
        apiKey?: string;
        apiUrl?: string;
        shopifyDomain?: string;
        claudeModel?: string;
      } = state
    ) => {
      if (typeof window !== 'undefined') {
        localStorage.setItem(
          'light-config',
          JSON.stringify({
            apiKey: configs.apiKey || state.apiKey,
            apiUrl: configs.apiUrl || state.apiUrl,
            shopifyDomain: configs.shopifyDomain || state.shopifyDomain,
            claudeModel: configs.claudeModel || state.claudeModel,
          })
        );
      }
    },
    [state]
  );

  return {
    ...state,
    setConfig,
    testConnection,
    saveConfig,
  };
}

/**
 * Hook to check if app is ready (configured and validated)
 */
export function useAppReady() {
  const config = useApiConfig();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (config.isConfigured) {
      config.testConnection().then((success) => {
        setIsReady(success);
      });
    }
  }, [config.isConfigured]);

  return {
    isReady,
    config,
  };
}
