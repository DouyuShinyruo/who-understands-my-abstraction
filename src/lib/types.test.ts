import { describe, it, expect } from '@jest/globals';
import type { Session, Slot } from './types';

// Compile-time type assertions: the `: Session` / `: Slot` annotations fail to
// compile (under `npx tsc --noEmit`) if the type shapes drift. Jest strips types
// at runtime, so the expect() calls are trivial sanity checks — the real check
// is that this file type-checks.
describe('types', () => {
  it('Session has required fields', () => {
    const s: Session = { id: '1', name: 'x', createdAt: '', updatedAt: '', status: 'active', targetProfile: { tags: [] }, mask: { type: 'insight_lotus' }, rounds: [] };
    expect(s.id).toBe('1');
  });
  it('Slot union is correct', () => {
    const x: Slot = 'L2';
    expect(x).toBe('L2');
  });
});
