'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/client/apiClient';
import type { Provider, AppSettings } from '@/lib/types';

export function SettingsForm() {
  const [provider, setProvider] = useState<Provider>('deepseek');
  const [baseUrl, setBaseUrl] = useState('');
  const [model, setModel] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [hasKey, setHasKey] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => { (async () => {
    const s = await api.getSettings();
    setProvider(s.provider); setBaseUrl(s.baseUrl); setModel(s.model); setHasKey(s.hasKey);
  })(); }, []);

  const save = async () => {
    const patch: Partial<AppSettings> = { provider, baseUrl, model };
    if (apiKey) patch.apiKey = apiKey;
    await api.saveSettings(patch);
    setApiKey(''); setSaved(true); setTimeout(() => setSaved(false), 1500);
    const s = await api.getSettings(); setHasKey(s.hasKey);
  };

  return (
    <div className="max-w-md flex flex-col gap-3 p-4">
      <h1 className="text-lg font-semibold">设置</h1>
      <label className="text-sm">供应商
        <select value={provider} onChange={e => setProvider(e.target.value as Provider)} className="ml-2 border rounded p-1">
          <option value="deepseek">DeepSeek</option><option value="openai">OpenAI</option><option value="custom">自定义</option>
        </select>
      </label>
      <input value={baseUrl} onChange={e => setBaseUrl(e.target.value)} placeholder="Base URL" className="border rounded p-2 text-sm" />
      <input value={model} onChange={e => setModel(e.target.value)} placeholder="模型 (如 deepseek-chat)" className="border rounded p-2 text-sm" />
      <input value={apiKey} onChange={e => setApiKey(e.target.value)} type="password" placeholder={hasKey ? '已设置,留空则不修改' : 'API Key'} className="border rounded p-2 text-sm" data-testid="api-key-input" />
      <button onClick={save} className="rounded bg-gray-900 text-white py-2">保存</button>
      {saved && <div className="text-green-600 text-sm">已保存</div>}
      <p className="text-xs text-gray-500">Key 仅保存在服务端,不会发往浏览器。</p>
    </div>
  );
}
