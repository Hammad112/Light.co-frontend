'use client';

import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Eye, EyeOff, Copy, CheckCircle, AlertTriangle } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useApiConfig } from '@/hooks/useApiConfig';

export function ApiKeysSettings() {
  const config = useApiConfig();
  const [isSaving, setIsSaving] = useState(false);
  const [isTestingConnection, setIsTestingConnection] = useState(false);

  const [formData, setFormData] = useState({
    apiKey: config.apiKey,
    apiUrl: config.apiUrl,
    shopifyDomain: config.shopifyDomain,
    claudeModel: config.claudeModel,
  });

  const [showApiKey, setShowApiKey] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      config.setConfig({
        apiKey: formData.apiKey,
        apiUrl: formData.apiUrl,
        shopifyDomain: formData.shopifyDomain,
        claudeModel: formData.claudeModel,
      });
      config.saveConfig(formData);
      toast.success('Settings saved successfully');
    } catch (error) {
      toast.error('Failed to save settings');
    } finally {
      setIsSaving(false);
    }
  };

  const handleTestConnection = async () => {
    setIsTestingConnection(true);
    try {
      const success = await config.testConnection();
      if (success) {
        toast.success('✅ Connected to backend successfully!');
      } else {
        toast.error('❌ Connection failed. Check your API URL and key.');
      }
    } finally {
      setIsTestingConnection(false);
    }
  };

  const handleCopy = (value: string, label: string) => {
    navigator.clipboard.writeText(value);
    toast.success(`${label} copied to clipboard`);
  };

  return (
    <div className="space-y-6">
      {/* Status Alert */}
      {config.error && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{config.error}</AlertDescription>
        </Alert>
      )}

      {config.isConfigured && !config.error && (
        <Alert className="border-green-200 bg-green-50 dark:bg-green-950 dark:border-green-800">
          <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
          <AlertDescription className="text-green-600 dark:text-green-400">
            ✅ Configuration is valid and ready to use
          </AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="backend" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="backend">Backend API</TabsTrigger>
          <TabsTrigger value="shopify">Shopify</TabsTrigger>
          <TabsTrigger value="claude">Claude</TabsTrigger>
        </TabsList>

        {/* Backend API Settings */}
        <TabsContent value="backend">
          <Card className="p-6 border border-zinc-200 dark:border-zinc-800">
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-white mb-6">
              Backend API Configuration
            </h2>

            <div className="space-y-6">
              {/* API URL */}
              <div>
                <Label className="text-sm font-medium text-zinc-900 dark:text-white mb-2 block">
                  API URL
                </Label>
                <Input
                  name="apiUrl"
                  type="text"
                  value={formData.apiUrl}
                  onChange={handleInputChange}
                  placeholder="http://localhost:3001"
                  className="font-mono text-sm"
                />
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2">
                  The base URL of your LIGHT Health backend server
                </p>
              </div>

              {/* API Key */}
              <div>
                <Label className="text-sm font-medium text-zinc-900 dark:text-white mb-2 block">
                  API Secret Key
                </Label>
                <div className="flex gap-2">
                  <Input
                    name="apiKey"
                    type={showApiKey ? 'text' : 'password'}
                    value={formData.apiKey}
                    onChange={handleInputChange}
                    placeholder="your-api-secret-key"
                    className="font-mono text-sm"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    className="px-3"
                    onClick={() => setShowApiKey(!showApiKey)}
                  >
                    {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="px-3"
                    onClick={() => handleCopy(formData.apiKey, 'API key')}
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2">
                  Set this to match API_SECRET_KEY in your backend .env file
                </p>
              </div>

              <Alert>
                <AlertDescription>
                  <strong>Setup Steps:</strong>
                  <ol className="list-decimal ml-4 mt-2 space-y-1 text-xs">
                    <li>Start backend: uvicorn app.main:app --reload --port 3001</li>
                    <li>Get API key from backend .env (API_SECRET_KEY)</li>
                    <li>Paste API URL (e.g., http://localhost:3001)</li>
                    <li>Click "Test Connection" to verify</li>
                  </ol>
                </AlertDescription>
              </Alert>

              <div className="flex gap-2 pt-4">
                <Button onClick={handleSave} disabled={isSaving || !formData.apiKey || !formData.apiUrl}>
                  {isSaving ? 'Saving...' : 'Save Settings'}
                </Button>
                <Button
                  variant="outline"
                  onClick={handleTestConnection}
                  disabled={isTestingConnection || !formData.apiKey || !formData.apiUrl}
                >
                  {isTestingConnection ? 'Testing...' : 'Test Connection'}
                </Button>
              </div>
            </div>
          </Card>
        </TabsContent>

        {/* Shopify Settings */}
        <TabsContent value="shopify">
          <Card className="p-6 border border-zinc-200 dark:border-zinc-800">
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-white mb-6">
              Shopify Integration
            </h2>

            <div className="space-y-6">
              {/* Shopify Domain */}
              <div>
                <Label className="text-sm font-medium text-zinc-900 dark:text-white mb-2 block">
                  Shopify Store Domain
                </Label>
                <Input
                  name="shopifyDomain"
                  type="text"
                  value={formData.shopifyDomain}
                  onChange={handleInputChange}
                  placeholder="your-store.myshopify.com"
                  className="font-mono text-sm"
                />
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2">
                  Your Shopify store domain (format: your-store.myshopify.com)
                </p>
              </div>

              <Alert>
                <AlertDescription>
                  <strong>Important:</strong> Shopify API credentials must be configured on the backend.
                  <br />
                  <br />
                  Set these in your backend .env file:
                  <code className="bg-slate-900 text-slate-100 p-2 rounded block mt-2 text-xs">
                    SHOPIFY_STORE_DOMAIN=your-store.myshopify.com
                    <br />
                    SHOPIFY_ACCESS_TOKEN=shpat_xxxxx
                    <br />
                    SHOPIFY_DEFAULT_BLOG_ID=xxxxx
                  </code>
                </AlertDescription>
              </Alert>

              <Button onClick={handleSave} disabled={isSaving}>
                {isSaving ? 'Saving...' : 'Save Settings'}
              </Button>
            </div>
          </Card>
        </TabsContent>

        {/* Claude Settings */}
        <TabsContent value="claude">
          <Card className="p-6 border border-zinc-200 dark:border-zinc-800">
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-white mb-6">
              Claude Model Configuration
            </h2>

            <div className="space-y-6">
              <div>
                <Label className="text-sm font-medium text-zinc-900 dark:text-white mb-2 block">
                  Claude Model Version
                </Label>
                <Input
                  name="claudeModel"
                  type="text"
                  value={formData.claudeModel}
                  onChange={handleInputChange}
                  placeholder="claude-sonnet-4-20250514"
                  className="font-mono text-sm"
                />
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2">
                  The Claude model to use for article generation. Set on the backend.
                </p>
              </div>

              <Alert>
                <AlertDescription>
                  <strong>Note:</strong> Claude model is configured on the backend via
                  ANTHROPIC_API_KEY. The model version is set in the backend code.
                </AlertDescription>
              </Alert>

              <Button onClick={handleSave} disabled={isSaving}>
                {isSaving ? 'Saving...' : 'Save Settings'}
              </Button>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
                </Button>
              </div>

              <Alert>
                <AlertDescription>
                  <strong>Important:</strong> Shopify API credentials must be configured on the backend.
                  <br />
                  <br />
                  Set these in your backend .env file:
                  <code className="bg-slate-900 text-slate-100 p-2 rounded block mt-2 text-xs">
                    SHOPIFY_STORE_DOMAIN=your-store.myshopify.com
                    <br />
                    SHOPIFY_ACCESS_TOKEN=shpat_xxxxx
                    <br />
                    SHOPIFY_DEFAULT_BLOG_ID=xxxxx
                  </code>
                </AlertDescription>
              </Alert>

              <Button onClick={handleSave} disabled={isSaving}>
                {isSaving ? 'Saving...' : 'Save Settings'}
              </Button>
            </div>
          </Card>
        </TabsContent>

        {/* Claude Settings */}
        <TabsContent value="claude">
          <Card className="p-6 border border-zinc-200 dark:border-zinc-800">
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-white mb-6">
              Claude Model Configuration
            </h2>

            <div className="space-y-6">
              <div>
                <Label className="text-sm font-medium text-zinc-900 dark:text-white mb-2 block">
                  Claude Model Version
                </Label>
                <Input
                  name="claudeModel"
                  type="text"
                  value={formData.claudeModel}
                  onChange={handleInputChange}
                  placeholder="claude-sonnet-4-20250514"
                  className="font-mono text-sm"
                />
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2">
                  The Claude model to use for article generation. Set on the backend.
                </p>
              </div>

              <Alert>
                <AlertDescription>
                  <strong>Note:</strong> Claude model is configured on the backend via
                  ANTHROPIC_API_KEY. The model version is set in the backend code.
                </AlertDescription>
              </Alert>

              <Button onClick={handleSave} disabled={isSaving}>
                {isSaving ? 'Saving...' : 'Save Settings'}
              </Button>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
