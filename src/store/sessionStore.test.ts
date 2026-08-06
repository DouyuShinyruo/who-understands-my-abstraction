import { describe, it, expect, beforeEach } from '@jest/globals';
import { useSessionStore } from './sessionStore';
import { api } from '@/lib/client/apiClient';

jest.mock('@/lib/client/apiClient', () => ({
  api: {
    listSessions: jest.fn(async () => [{ id: '1', name: 'A', createdAt: '', updatedAt: '', status: 'active', targetProfile: { tags: [] }, mask: { type: 'insight_lotus' }, rounds: [] }]),
    createSession: jest.fn(async (b: any) => ({ id: '2', name: b.name, createdAt: '', updatedAt: '', status: 'active', targetProfile: { tags: [] }, mask: { type: 'insight_lotus' }, rounds: [] })),
    deleteSession: jest.fn(async () => {}),
  },
}));

beforeEach(() => useSessionStore.setState({ sessions: [], activeId: null }));

describe('useSessionStore', () => {
  it('load populates sessions and picks first active', async () => {
    await useSessionStore.getState().load();
    expect(useSessionStore.getState().sessions).toHaveLength(1);
    expect(useSessionStore.getState().activeId).toBe('1');
  });
  it('create prepends and activates', async () => {
    await useSessionStore.getState().create('B');
    expect(useSessionStore.getState().sessions[0].id).toBe('2');
    expect(useSessionStore.getState().activeId).toBe('2');
  });
  it('remove drops and reselects', async () => {
    await useSessionStore.getState().load();
    await useSessionStore.getState().remove('1');
    expect(useSessionStore.getState().sessions).toHaveLength(0);
    expect(useSessionStore.getState().activeId).toBeNull();
  });
});
