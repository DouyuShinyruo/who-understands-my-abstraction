'use client';
import { useSyncExternalStore } from 'react';

const CHANNEL = 'theme-change';

function subscribe(callback: () => void) {
  window.addEventListener(CHANNEL, callback);
  return () => window.removeEventListener(CHANNEL, callback);
}

function getSnapshot() {
  return document.documentElement.classList.contains('dark');
}

function getServerSnapshot() {
  return false;
}

export function ThemeToggle() {
  // Reading the DOM class via useSyncExternalStore avoids setState-in-effect
  // and stays SSR-safe (server renders the light icon; client syncs on mount).
  const dark = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const toggle = () => {
    const next = !document.documentElement.classList.contains('dark');
    document.documentElement.classList.toggle('dark', next);
    try {
      localStorage.setItem('theme', next ? 'dark' : 'light');
    } catch {
      /* storage may be blocked */
    }
    window.dispatchEvent(new Event(CHANNEL));
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="切换主题"
      suppressHydrationWarning
      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      {dark ? '☀️' : '🌙'}
    </button>
  );
}
