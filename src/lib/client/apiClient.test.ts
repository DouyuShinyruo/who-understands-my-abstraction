/** @jest-environment jsdom */
import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import { api } from './apiClient';

function mockFetchResponse(body: unknown, status: number): void {
  (globalThis.fetch as jest.Mock).mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    statusText: status === 500 ? 'Internal Server Error' : 'OK',
    json: async () => body,
  });
}

describe('apiClient', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => { globalThis.fetch = jest.fn(); });
  afterEach(() => { globalThis.fetch = originalFetch; });

  it('extractTags throws on a 500 response instead of resolving undefined', async () => {
    mockFetchResponse({ error: 'boom' }, 500);
    await expect(api.extractTags('某简介')).rejects.toThrow(/500/);
  });

  it('createSession throws on a 500 response instead of prepending a phantom session', async () => {
    mockFetchResponse({ error: 'boom' }, 500);
    await expect(api.createSession({ name: 'A' })).rejects.toThrow(/500/);
  });

  it('resolves parsed JSON on a 2xx response', async () => {
    mockFetchResponse([{ id: '1' }], 200);
    await expect(api.listSessions()).resolves.toEqual([{ id: '1' }]);
  });
});
