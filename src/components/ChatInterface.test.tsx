/** @jest-environment jsdom */
import { describe, it, expect } from '@jest/globals';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ChatInterface } from './ChatInterface';
import type { Session } from '@/lib/types';
import { api } from '@/lib/client/apiClient';

// Global jest (not @jest/globals) for jest.mock/jest.fn — SWC hoisting convention (Tasks 12/14).
jest.mock('@/lib/client/apiClient', () => ({
  api: {
    updateSession: jest.fn(async () => {}),
    streamGenerate: jest.fn(async (_id: string, _msg: string, onEvent: (e: any) => void) => { onEvent({ message: 'boom' }); }),
  },
}));

const S = { status: 'active', targetProfile: { tags: [] }, mask: { type: 'insight_lotus' }, rounds: [] } as unknown as Session;

describe('ChatInterface', () => {
  it('surfaces the error from a slot-less SSE error frame', async () => {
    render(<ChatInterface session={S} />);
    fireEvent.change(screen.getByTestId('their-input'), { target: { value: 'hi' } });
    fireEvent.click(screen.getByTestId('generate-btn'));
    await waitFor(() => expect(screen.getByText(/boom/)).toBeTruthy());
  });
  it('shows cool hint when cooled', () => {
    render(<ChatInterface session={{ ...S, status: 'cooled' }} />);
    expect(screen.getByText(/冷却中/)).toBeTruthy();
  });
});
