'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/client/apiClient';
import type { AppSettings, Provider } from '@/lib/types';
import { Button, Card, Input } from './ui';

const PROVIDERS: { value: Provider; label: string }[] = [
  { value: 'deepseek', label: 'DeepSeek' },
  { value: 'openai', label: 'OpenAI' },
  { value: 'custom', label: '自定义' },
];

export function SettingsForm() {
  const [provider, setProvider] = useState<Provider>('deepseek');
  const [baseUrl, setBaseUrl] = useState('');
  const [model, setModel] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [hasKey, setHasKey] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    (async () => {
      const s = await api.getSettings();
      setProvider(s.provider);
      setBaseUrl(s.baseUrl);
      setModel(s.model);
      setHasKey(s.hasKey);
    })();
  }, []);

  const save = async () => {
    const patch: Partial<AppSettings> = { provider, baseUrl, model };
    if (apiKey) patch.apiKey = apiKey;
    await api.saveSettings(patch);
    setApiKey('');
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
    const s = await api.getSettings();
    setHasKey(s.hasKey);
  };

  return (
    <div className="mx-auto max-w-md p-6">
      <h1 className="mb-4 text-lg font-semibold">设置</h1>
      <Card className="flex flex-col gap-3 p-4">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-wider text-muted-2">供应商</span>
          <div className="mt-1 inline-flex rounded-lg border border-border p-0.5">
            {PROVIDERS.map((pv) => (
              <button
                key={pv.value}
                onClick={() => setProvider(pv.value)}
                className={`rounded-md px-3 py-1 text-xs ${
                  provider === pv.value ? 'bg-accent text-white' : 'text-muted hover:text-foreground'
                }`}
              >
                {pv.label}
              </button>
            ))}
          </div>
        </div>
        <Input value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} placeholder="Base URL" label="Base URL" />
        <Input value={model} onChange={(e) => setModel(e.target.value)} placeholder="模型 (如 deepseek-chat)" label="模型" />
        <Input
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          type="password"
          placeholder={hasKey ? '已设置,留空则不修改' : 'API Key'}
          label="API Key"
          data-testid="api-key-input"
        />
        <Button onClick={save}>保存</Button>
        {saved && <div className="text-xs text-green-600">已保存</div>}
        <p className="text-xs text-muted">Key 仅保存在服务端,不会发往浏览器。</p>
      </Card>
    </div>
  );
}
