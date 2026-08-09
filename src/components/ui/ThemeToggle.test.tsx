/** @jest-environment jsdom */
import { describe, it, expect, beforeAll } from '@jest/globals';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeToggle } from './ThemeToggle';

beforeAll(() => {
  // matchMedia is not implemented in jsdom.
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} }),
  });
});

describe('ThemeToggle', () => {
  it('toggles the .dark class on <html>', () => {
    render(<ThemeToggle />);
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    fireEvent.click(screen.getByRole('button', { name: '切换主题' }));
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: '切换主题' }));
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });
});
