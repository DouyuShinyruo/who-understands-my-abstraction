# Frontend Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the entire UI of 「谁懂我的抽象」 into a cohesive minimal/indigo design system with light+dark mode, a focus-column main layout, and shared UI primitives — without touching any backend, logic, data, or test contract.

**Architecture:** Tailwind v4 CSS-first design tokens in `globals.css` (semantic CSS vars + `@theme inline` color utilities + `.dark` class strategy) → `next/font` (Inter + JetBrains Mono) wired in `layout.tsx` with an anti-FOUC theme script → a small `components/ui/*` primitive layer consumed by every refactored component. Profile/Mask editors stay as standalone, testable components but are composed inside a collapsible chip-bar panel in `ChatInterface`.

**Tech Stack:** Next.js 16 (App Router), React 19, Tailwind CSS v4 (`@tailwindcss/postcss`), TypeScript strict, Jest + RTL.

**Spec:** `docs/superpowers/specs/2026-08-09-frontend-redesign-design.md`

---

## Global constraints (read before every task)

1. **Do not modify** `src/app/api/**`, `src/lib/**`, `src/store/**`, or any `*.test.*` file's assertions. You MAY add new test files.
2. **Preserve every `data-testid`** and these visible strings exactly: `冷却中`, `已复制,去发给他/她`. Keep button text semantics (`生成回复` / `记录本轮`).
3. **Next.js 16 caveat (AGENTS.md):** After Task 0 (install), read the relevant guides under `node_modules/next/dist/docs/` (search for `font`, `layout`, `css`) before editing `layout.tsx`. Heed any deprecation notices. If `next/font/google` import path or the `<script>` placement guidance differs from this plan, follow the bundled docs.
4. **Run after every task:** `npx tsc --noEmit` (typecheck) and the affected test file. Run the full suite (`npx jest`) before committing.
5. **Commit per task** with the message given. End every commit message with the co-author trailer.
6. **No new runtime dependencies.** `next/font` ships with Next.

---

## File map

**New:**
- `src/components/ui/Button.tsx`, `Card.tsx`, `Input.tsx`, `Textarea.tsx`, `Chip.tsx`, `IconButton.tsx`, `Banner.tsx`, `Skeleton.tsx`, `ThemeToggle.tsx`, `index.ts`
- `src/components/ui/ThemeToggle.test.tsx`

**Rewrite (style/structure only, behavior + testids preserved):**
- `src/app/globals.css`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/settings/page.tsx`
- `src/components/ChatInterface.tsx`, `ReplyCard.tsx`, `SessionList.tsx`, `MaskSelector.tsx`, `ProfileBuilder.tsx`, `HistoryDrawer.tsx`, `SettingsForm.tsx`

**Untouched:** everything under `src/app/api/`, `src/lib/`, `src/store/`, and all existing `*.test.*` files.

---

## Task 0: Install dependencies and baseline the toolchain

**Files:** none (environment only)

- [ ] **Step 1: Install**

```bash
npm install
```

- [ ] **Step 2: Confirm Next docs exist and skim font/layout guidance**

```bash
ls node_modules/next/dist/docs/ 2>/dev/null
```
If the directory lists guides, open any whose name matches `font`/`layout`/`css`/`app-router` and note Next-16 specifics for Task 2.

- [ ] **Step 3: Baseline — all existing tests + typecheck + lint must be green before we start**

```bash
npx tsc --noEmit
npx jest
npm run lint
```
Expected: tsc clean; jest **16 suites pass**; lint clean. If anything is red before we start, stop and report.

- [ ] **Step 4: No commit (no code change).** Proceed to Task 1.

---

## Task 1: Design tokens + dark-mode foundation (`globals.css`)

**Files:**
- Modify: `src/app/globals.css`

- [ ] **Step 1: Replace the entire file with the token system**

```css
@import "tailwindcss";

/* Class-based dark mode (Tailwind v4 defaults to prefers-color-scheme). */
@custom-variant dark (&:where(.dark, .dark *));

:root {
  --background: #ffffff;
  --surface: #fafafa;
  --border: #ececec;
  --foreground: #18181b;
  --muted: #71717a;
  --muted-2: #a1a1aa;

  --accent: #4f46e5;
  --accent-strong: #4338ca;
  --accent-ink: #4f46e5;
  --accent-tint: #f5f5ff;
  --accent-border: #c7c9f8;

  --danger: #e11d48;
  --danger-tint: #fef2f4;
}

.dark {
  --background: #0c0a14;
  --surface: #14111f;
  --border: #2a2540;
  --foreground: #e9e7f0;
  --muted: #a1a1aa;
  --muted-2: #71717a;

  --accent: #6366f1;
  --accent-strong: #818cf8;
  --accent-ink: #a5b4fc;
  --accent-tint: #1a1830;
  --accent-border: #3a3556;

  --danger: #fb7185;
  --danger-tint: #2a1419;
}

/* Map raw values to Tailwind color/font utilities. `inline` keeps the var
   reference so utilities react to :root / .dark overrides at runtime. */
@theme inline {
  --font-sans: var(--font-inter), "PingFang SC", "Microsoft YaHei", "Noto Sans SC", system-ui, sans-serif;
  --font-mono: var(--font-jetbrains-mono), ui-monospace, SFMono-Regular, monospace;

  --color-background: var(--background);
  --color-surface: var(--surface);
  --color-border: var(--border);
  --color-foreground: var(--foreground);
  --color-muted: var(--muted);
  --color-muted-2: var(--muted-2);

  --color-accent: var(--accent);
  --color-accent-strong: var(--accent-strong);
  --color-accent-ink: var(--accent-ink);
  --color-accent-tint: var(--accent-tint);
  --color-accent-border: var(--accent-border);

  --color-danger: var(--danger);
  --color-danger-tint: var(--danger-tint);
}

html, body { height: 100%; }

body {
  background: var(--background);
  color: var(--foreground);
  font-family: var(--font-sans);
  -webkit-font-smoothing: antialiased;
}

/* Quiet scrollbars to match the minimal aesthetic. */
* { scrollbar-width: thin; }
```

- [ ] **Step 2: Typecheck + tests + lint**

```bash
npx tsc --noEmit && npx jest && npm run lint
```
Expected: all green (CSS-only change; nothing breaks).

- [ ] **Step 3: Commit**

```bash
git add src/app/globals.css
git commit -m "feat(ui): design tokens + class-based dark mode foundation

Co-Authored-By: Claude <noreply@anthropic.com>"
```

---

## Task 2: Fonts, anti-FOUC theme script, body shell (`layout.tsx`)

**Files:**
- Modify: `src/app/layout.tsx`

- [ ] **Step 1: Replace the file**

> Verify against `node_modules/next/dist/docs/` (Task 0 Step 2). The `next/font/google` import and the inline `<script>` placement below are the standard App-Router pattern; if Next 16 changed either, follow the docs.

```tsx
import './globals.css';
import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains-mono', display: 'swap' });

export const metadata: Metadata = { title: '谁懂我的抽象' };
export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

// Runs before first paint so the .dark class is set with no white flash.
const themeScript = `(() => {
  try {
    const s = localStorage.getItem('theme');
    if (s === 'dark' || (!s && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
    }
  } catch {}
})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh" className={`${inter.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="bg-background text-foreground">{children}</body>
    </html>
  );
}
```

- [ ] **Step 2: Typecheck + tests + lint**

```bash
npx tsc --noEmit && npx jest && npm run lint
```
Expected: all green.

- [ ] **Step 3: Commit**

```bash
git add src/app/layout.tsx
git commit -m "feat(ui): wire Inter + JetBrains Mono via next/font, anti-FOUC theme script

Co-Authored-By: Claude <noreply@anthropic.com>"
```

---

## Task 3: UI primitives — Button, Card, IconButton, Banner, Skeleton

**Files:**
- Create: `src/components/ui/Button.tsx`, `Card.tsx`, `IconButton.tsx`, `Banner.tsx`, `Skeleton.tsx`

- [ ] **Step 1: Create `Button.tsx`**

```tsx
import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'ink' | 'ghost' | 'danger';
type Size = 'sm' | 'md';

const BASE =
  'inline-flex items-center justify-center gap-1.5 font-semibold rounded-lg transition-colors ' +
  'disabled:opacity-50 disabled:cursor-not-allowed ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background';

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-accent text-white hover:bg-accent-strong',
  ink: 'bg-foreground text-background hover:opacity-90',
  ghost: 'bg-transparent text-muted border border-border hover:bg-surface hover:text-foreground',
  danger: 'bg-danger text-white hover:opacity-90',
};

const SIZES: Record<Size, string> = { sm: 'text-xs px-3 py-1.5', md: 'text-sm px-4 py-2' };

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  children: ReactNode;
}

export function Button({ variant = 'primary', size = 'md', loading = false, className = '', children, ...rest }: Props) {
  return (
    <button {...rest} aria-busy={loading || undefined} className={`${BASE} ${VARIANTS[variant]} ${SIZES[size]} ${loading ? 'cursor-wait' : ''} ${className}`}>
      {children}
    </button>
  );
}
```

- [ ] **Step 2: Create `Card.tsx`**

```tsx
import type { HTMLAttributes, ReactNode } from 'react';

interface Props extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function Card({ children, className = '', ...rest }: Props) {
  return (
    <div {...rest} className={`rounded-xl border border-border bg-background ${className}`}>
      {children}
    </div>
  );
}
```

- [ ] **Step 3: Create `IconButton.tsx`**

```tsx
import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string; // rendered as accessible name
  children: ReactNode;
}

export function IconButton({ label, children, className = '', ...rest }: Props) {
  return (
    <button
      {...rest}
      aria-label={label}
      title={label}
      className={`inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${className}`}
    >
      {children}
    </button>
  );
}
```

- [ ] **Step 4: Create `Banner.tsx`**

```tsx
import type { ReactNode } from 'react';

interface Props {
  tone?: 'info' | 'danger';
  children: ReactNode;
}

export function Banner({ tone = 'info', children }: Props) {
  const palette = tone === 'danger' ? 'bg-danger-tint text-danger border-danger/30' : 'bg-accent-tint text-accent-ink border-accent-border';
  return <div className={`rounded-lg border px-3 py-2 text-sm ${palette}`}>{children}</div>;
}
```

- [ ] **Step 5: Create `Skeleton.tsx`**

```tsx
export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-surface ${className}`} />;
}
```

- [ ] **Step 6: Typecheck + lint**

```bash
npx tsc --noEmit && npm run lint
```
Expected: clean.

- [ ] **Step 7: Commit**

```bash
git add src/components/ui/Button.tsx src/components/ui/Card.tsx src/components/ui/IconButton.tsx src/components/ui/Banner.tsx src/components/ui/Skeleton.tsx
git commit -m "feat(ui): Button, Card, IconButton, Banner, Skeleton primitives

Co-Authored-By: Claude <noreply@anthropic.com>"
```

---

## Task 4: UI primitives — Input, Textarea, Chip

**Files:**
- Create: `src/components/ui/Input.tsx`, `Textarea.tsx`, `Chip.tsx`

- [ ] **Step 1: Create `Input.tsx`**

```tsx
import type { InputHTMLAttributes, ReactNode } from 'react';

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label?: ReactNode;
}

export function Input({ label, className = '', ...rest }: Props) {
  return (
    <label className="flex flex-col gap-1">
      {label ? <span className="font-mono text-[10px] uppercase tracking-wider text-muted-2">{label}</span> : null}
      <input
        {...rest}
        className={`rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-2 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30 ${className}`}
      />
    </label>
  );
}
```

- [ ] **Step 2: Create `Textarea.tsx`**

```tsx
import type { TextareaHTMLAttributes, ReactNode } from 'react';

interface Props extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: ReactNode;
}

export function Textarea({ label, className = '', ...rest }: Props) {
  return (
    <label className="flex flex-col gap-1">
      {label ? <span className="font-mono text-[10px] uppercase tracking-wider text-muted-2">{label}</span> : null}
      <textarea
        {...rest}
        className={`rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-2 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30 ${className}`}
      />
    </label>
  );
}
```

- [ ] **Step 3: Create `Chip.tsx`**

```tsx
import type { MouseEventHandler, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  active?: boolean;
  onClick?: MouseEventHandler<HTMLSpanElement>;
  onEdit?: MouseEventHandler<HTMLButtonElement>;
  onRemove?: MouseEventHandler<HTMLButtonElement>;
}

export function Chip({ children, active = false, onClick, onEdit, onRemove }: Props) {
  const base = active
    ? 'bg-accent text-white border-transparent'
    : 'bg-background text-foreground border-border hover:border-accent-border';
  return (
    <span
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs ${base} ${onClick ? 'cursor-pointer' : ''}`}
    >
      {children}
      {onEdit ? <button type="button" onClick={onEdit} className="text-[10px] opacity-60 hover:opacity-100">✎</button> : null}
      {onRemove ? <button type="button" onClick={onRemove} aria-label="移除" className="text-[11px] leading-none opacity-50 hover:opacity-100">×</button> : null}
    </span>
  );
}
```

- [ ] **Step 4: Typecheck + lint**

```bash
npx tsc --noEmit && npm run lint
```
Expected: clean.

- [ ] **Step 5: Commit**

```bash
git add src/components/ui/Input.tsx src/components/ui/Textarea.tsx src/components/ui/Chip.tsx
git commit -m "feat(ui): Input, Textarea, Chip primitives

Co-Authored-By: Claude <noreply@anthropic.com>"
```

---

## Task 5: ThemeToggle (TDD)

**Files:**
- Create: `src/components/ui/ThemeToggle.tsx`, `ThemeToggle.test.tsx`

- [ ] **Step 1: Write the failing test**

`src/components/ui/ThemeToggle.test.tsx`:

```tsx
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
```

- [ ] **Step 2: Run — verify it fails**

```bash
npx jest src/components/ui/ThemeToggle.test.tsx
```
Expected: FAIL (module not found / `ThemeToggle` undefined).

- [ ] **Step 3: Implement `ThemeToggle.tsx`**

```tsx
'use client';
import { useEffect, useState } from 'react';

export function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains('dark'));
  }, []);

  const toggle = () => {
    const next = !dark;
    document.documentElement.classList.toggle('dark', next);
    try { localStorage.setItem('theme', next ? 'dark' : 'light'); } catch { /* storage may be blocked */ }
    setDark(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="切换主题"
      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      {dark ? '☀️' : '🌙'}
    </button>
  );
}
```

- [ ] **Step 4: Run — verify pass**

```bash
npx jest src/components/ui/ThemeToggle.test.tsx
```
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/ui/ThemeToggle.tsx src/components/ui/ThemeToggle.test.tsx
git commit -m "feat(ui): ThemeToggle with persisted class-based dark mode

Co-Authored-By: Claude <noreply@anthropic.com>"
```

---

## Task 6: Barrel export + primitives sanity

**Files:**
- Create: `src/components/ui/index.ts`

- [ ] **Step 1: Create the barrel**

```ts
export { Button } from './Button';
export { Card } from './Card';
export { Input } from './Input';
export { Textarea } from './Textarea';
export { Chip } from './Chip';
export { IconButton } from './IconButton';
export { Banner } from './Banner';
export { Skeleton } from './Skeleton';
export { ThemeToggle } from './ThemeToggle';
```

- [ ] **Step 2: Typecheck + full suite + lint**

```bash
npx tsc --noEmit && npx jest && npm run lint
```
Expected: all green (existing 16 suites + new ThemeToggle suite).

- [ ] **Step 3: Commit**

```bash
git add src/components/ui/index.ts
git commit -m "feat(ui): barrel export for ui primitives

Co-Authored-By: Claude <noreply@anthropic.com>"
```

---

## Task 7: Refactor `ReplyCard` (active state + tokens)

**Files:**
- Modify: `src/components/ReplyCard.tsx`
- Existing test to keep green: `src/components/ReplyCard.test.tsx`

> Contract to preserve: `data-testid="card-${slot}"`; disabled when `disabled || loading || !text`; clicking a card with text calls `onChoose(text)` and shows `已复制,去发给他/她`. Adds an optional `active` visual.

- [ ] **Step 1: Replace the file**

```tsx
'use client';
import { useState } from 'react';
import type { Slot } from '@/lib/types';
import { Skeleton } from './ui';

interface Props {
  slot: Slot;
  label: string;
  text: string;
  loading: boolean;
  disabled?: boolean;
  active?: boolean;
  onChoose: (text: string) => void;
}

export function ReplyCard({ slot, label, text, loading, disabled, active = false, onChoose }: Props) {
  const [copied, setCopied] = useState(false);
  const handle = async () => {
    if (!text) return;
    try { await navigator.clipboard.writeText(text); } catch { /* clipboard may be blocked in tests */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
    onChoose(text);
  };
  return (
    <button
      disabled={disabled || loading || !text}
      onClick={handle}
      data-testid={`card-${slot}`}
      style={active ? { boxShadow: 'inset 3px 0 0 var(--accent)' } : undefined}
      className={`w-full rounded-xl border p-3 text-left transition-colors ${
        active ? 'border-accent-border bg-accent-tint' : 'border-border bg-background hover:border-accent-border'
      } disabled:cursor-not-allowed disabled:opacity-50`}
    >
      <div className="mb-1 font-mono text-[10px] font-bold uppercase tracking-wider text-accent-ink">{label}</div>
      {loading && !text ? (
        <div className="space-y-1.5">
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-2/3" />
        </div>
      ) : (
        <div className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">{text}</div>
      )}
      {active && <div className="mt-1 text-[11px] text-accent-ink">已选用</div>}
      {copied && !active && <div className="mt-1 text-[11px] text-green-600">已复制,去发给他/她</div>}
    </button>
  );
}
```

- [ ] **Step 2: Run existing test — must stay green**

```bash
npx jest src/components/ReplyCard.test.tsx
```
Expected: PASS (both cases — skeleton-disabled, and click→onChoose+`已复制,去发给他/她`).

- [ ] **Step 3: Commit**

```bash
git add src/components/ReplyCard.tsx
git commit -m "feat(ui): ReplyCard active state + token styling

Co-Authored-By: Claude <noreply@anthropic.com>"
```

---

## Task 8: Refactor `ProfileBuilder` + `MaskSelector` (restyle only)

**Files:**
- Modify: `src/components/ProfileBuilder.tsx`, `src/components/MaskSelector.tsx`
- Existing tests to keep green: `ProfileBuilder.test.tsx` (`raw-input`, `extract-btn`).

> These stay full, always-rendered editors (unit-tested in isolation). The collapse-into-chip-bar happens in `ChatInterface` (Task 9), not here. Preserve `data-testid="raw-input"` (textarea), `data-testid="extract-btn"` (button), `data-testid="custom-mask-input"` (input). Preserve exact extract behavior.

- [ ] **Step 1: Replace `ProfileBuilder.tsx`**

```tsx
'use client';
import { useState } from 'react';
import type { TargetProfile } from '@/lib/types';
import { api } from '@/lib/client/apiClient';
import { Button, Chip, Input, Textarea } from './ui';

interface Props { value: TargetProfile; onChange: (p: TargetProfile) => void; }

export function ProfileBuilder({ value, onChange }: Props) {
  const [raw, setRaw] = useState(value.rawText ?? '');
  const [busy, setBusy] = useState(false);

  const extract = async () => {
    if (!raw.trim()) return;
    setBusy(true);
    try {
      const tags = await api.extractTags(raw);
      onChange({ ...value, rawText: raw, tags: tags?.length ? tags : value.tags });
    } finally { setBusy(false); }
  };

  const removeTag = (t: string) => onChange({ ...value, tags: value.tags.filter(x => x !== t) });

  return (
    <div className="flex flex-col gap-2.5">
      <Textarea
        value={raw}
        onChange={e => setRaw(e.target.value)}
        placeholder="粘贴对方的简介/标签/朋友圈文案…"
        label="对方画像"
        rows={3}
        data-testid="raw-input"
      />
      <Button variant="ink" size="sm" onClick={extract} disabled={busy} data-testid="extract-btn">
        {busy ? '提炼中…' : '智能提炼'}
      </Button>
      {value.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {value.tags.map(t => <Chip key={t} onRemove={() => removeTag(t)}>{t}</Chip>)}
        </div>
      )}
      <div className="grid grid-cols-3 gap-2">
        <Input value={value.occupation ?? ''} onChange={e => onChange({ ...value, occupation: e.target.value })} placeholder="职业" />
        <Input value={value.mbti ?? ''} onChange={e => onChange({ ...value, mbti: e.target.value })} placeholder="MBTI" />
        <Input value={value.status ?? ''} onChange={e => onChange({ ...value, status: e.target.value })} placeholder="当前状态" />
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Replace `MaskSelector.tsx`**

```tsx
'use client';
import { MASKS } from '@/lib/server/llm/promptTemplates';
import type { MaskConfig, MaskType } from '@/lib/types';
import { Chip, Input } from './ui';

interface Props {
  value: MaskConfig;
  onChange: (m: MaskConfig) => void;
}

const PRESETS: Exclude<MaskType, 'custom'>[] = ['insight_lotus', 'gentle_knife', 'rational_straight'];

export function MaskSelector({ value, onChange }: Props) {
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex flex-wrap gap-2">
        {PRESETS.map(t => {
          const m = MASKS[t];
          const active = value.type === t;
          return (
            <Chip key={t} active={active} onClick={() => onChange({ type: t })}>
              {m.emoji} {m.name}
            </Chip>
          );
        })}
      </div>
      <details className="text-xs">
        <summary className="cursor-pointer text-muted">自定义面具</summary>
        <Input
          value={value.type === 'custom' ? (value.customPrompt ?? '') : ''}
          onChange={e => onChange({ type: 'custom', customPrompt: e.target.value })}
          placeholder="一句话描述你的语气,如 我是处女座,说话带刺"
          className="mt-2"
          data-testid="custom-mask-input"
        />
      </details>
    </div>
  );
}
```

- [ ] **Step 3: Run existing tests — must stay green**

```bash
npx jest src/components/ProfileBuilder.test.tsx
```
Expected: PASS.

- [ ] **Step 4: Typecheck + lint**

```bash
npx tsc --noEmit && npm run lint
```
Expected: clean.

- [ ] **Step 5: Commit**

```bash
git add src/components/ProfileBuilder.tsx src/components/MaskSelector.tsx
git commit -m "feat(ui): restyle ProfileBuilder + MaskSelector on primitives

Co-Authored-By: Claude <noreply@anthropic.com>"
```

---

## Task 9: Refactor `ChatInterface` — focus column + context chip bar

**Files:**
- Modify: `src/components/ChatInterface.tsx`
- Existing test to keep green: `ChatInterface.test.tsx` (`their-input`, `generate-btn`, surfaces `/boom/`, shows `/冷却中/` when cooled).

> Behavior is identical; only structure/styling changes. The ProfileBuilder + MaskSelector now live in a collapsible panel toggled by a context chip bar. `their-input` / `generate-btn` / `myreply-input` stay always-visible. Cooled banner keeps the text `冷却中`.

- [ ] **Step 1: Replace the file**

```tsx
'use client';
import { useState } from 'react';
import type { Session, Slot } from '@/lib/types';
import { api } from '@/lib/client/apiClient';
import { useSessionStore } from '@/store/sessionStore';
import { ReplyCard } from './ReplyCard';
import { MaskSelector } from './MaskSelector';
import { ProfileBuilder } from './ProfileBuilder';
import { Banner, Button, Chip, Textarea } from './ui';

const ACTIVE_CARDS: { slot: Slot; label: string }[] = [
  { slot: 'L1', label: 'L1 · 试探捧杀' },
  { slot: 'L2', label: 'L2 · 深度共鸣' },
  { slot: 'L3', label: 'L3 · 暧昧升温' },
];
const COOLED_CARDS: { slot: Slot; label: string }[] = [
  { slot: 'A', label: 'A · 礼貌敷衍' },
  { slot: 'B', label: 'B · 冷处理' },
];

export function ChatInterface({ session }: { session: Session }) {
  const reload = useSessionStore(s => s.load);
  const [their, setTheir] = useState('');
  const [myReply, setMyReply] = useState('');
  const [cards, setCards] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editOpen, setEditOpen] = useState(false);

  const cooled = session.status === 'cooled';
  const cardSet = cooled ? COOLED_CARDS : ACTIVE_CARDS;
  const p = session.targetProfile;
  const hasProfile = (p.tags.length + (p.occupation ? 1 : 0) + (p.mbti ? 1 : 0) + (p.status ? 1 : 0)) > 0;

  const persistProfileMask = async (patch: Partial<Session>) => {
    await api.updateSession(session.id, patch);
    await reload();
  };

  const generate = async () => {
    if (!their.trim()) return;
    setLoading(true); setError(null); setCards({});
    try {
      await api.streamGenerate(session.id, their, (e: { slot?: Slot; delta?: string; done?: boolean; message?: string }) => {
        if (!e.slot) { setError(e.message ?? '生成失败,检查 API Key'); return; }
        const slot = e.slot;
        if (e.delta) setCards(prev => ({ ...prev, [slot]: (prev[slot] ?? '') + e.delta! }));
      });
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : '生成失败,检查 API Key');
    } finally { setLoading(false); }
  };

  const choose = (text: string) => setMyReply(text);

  const record = async () => {
    if (!their.trim() || !myReply.trim()) return;
    const chosenLevel = Object.entries(cards).find(([, t]) => t === myReply)?.[0] ?? 'custom';
    await api.recordRound(session.id, {
      theirMessage: their, myReply,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any -- dynamic level derived from cards
      chosenLevel: chosenLevel as any,
      generated: { l1: cards.L1 ?? '', l2: cards.L2 ?? '', l3: cards.L3 ?? '' },
    });
    await reload();
    setTheir(''); setMyReply(''); setCards({});
  };

  const goodbye = async () => {
    if (!confirm('真的要结束这场对话吗?')) return;
    await api.goodbye(session.id);
    await reload();
  };
  const revive = async () => { await api.revive(session.id); await reload(); };

  const statusText = `${hasProfile ? '画像 ✓' : '画像 –'} · 面具 ✓ · ${their.trim() ? '待生成' : '待输入'}`;

  return (
    <div className="flex flex-col gap-3">
      {cooled && (
        <Banner tone="info">
          🧊 冷却中,回复将保持克制
          <button onClick={revive} className="ml-2 underline">重新热聊</button>
        </Banner>
      )}

      {/* Context chip bar */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-2">
        <span className="mr-1 font-mono text-[10px] uppercase tracking-wider text-muted-2">画像</span>
        {hasProfile ? (
          <>
            {p.tags.map(t => <Chip key={t} onEdit={() => setEditOpen(true)}>{t}</Chip>)}
            {p.occupation ? <Chip onEdit={() => setEditOpen(true)}>{p.occupation}</Chip> : null}
            {p.mbti ? <Chip onEdit={() => setEditOpen(true)}>{p.mbti}</Chip> : null}
            {p.status ? <Chip onEdit={() => setEditOpen(true)}>{p.status}</Chip> : null}
          </>
        ) : (
          <button onClick={() => setEditOpen(true)} className="text-xs text-accent-ink underline">粘贴对方简介来建画像</button>
        )}
        <span className="mx-1 ml-auto font-mono text-[10px] uppercase tracking-wider text-muted-2">面具</span>
        <Chip active onClick={() => setEditOpen(true)}>🎭 {session.mask.type}</Chip>
      </div>

      {/* Collapsible edit panel */}
      {editOpen && (
        <div className="flex flex-col gap-3 rounded-xl border border-border bg-background p-3">
          <ProfileBuilder value={session.targetProfile} onChange={p2 => persistProfileMask({ targetProfile: p2 })} />
          <MaskSelector value={session.mask} onChange={m => persistProfileMask({ mask: m })} />
          <button onClick={() => setEditOpen(false)} className="self-start text-xs text-muted hover:text-foreground">收起</button>
        </div>
      )}

      <Textarea
        value={their}
        onChange={e => setTheir(e.target.value)}
        placeholder="对方刚说了什么……"
        label="▸ 对方刚说了什么"
        rows={2}
        data-testid="their-input"
      />

      <div className="flex items-center justify-between gap-3">
        <Button onClick={generate} disabled={loading || !their.trim()} data-testid="generate-btn">
          {loading ? '生成中…' : '⚡ 生成回复'}
        </Button>
        <span className="font-mono text-[10px] uppercase tracking-wider text-muted-2">{statusText}</span>
      </div>

      {error && <Banner tone="danger">{error}</Banner>}

      <div className="grid gap-2">
        {cardSet.map(c => (
          <ReplyCard
            key={c.slot}
            slot={c.slot}
            label={c.label}
            text={cards[c.slot] ?? ''}
            loading={loading}
            active={myReply !== '' && cards[c.slot] === myReply}
            onChoose={choose}
          />
        ))}
      </div>

      <Textarea
        value={myReply}
        onChange={e => setMyReply(e.target.value)}
        placeholder="我的回复(选卡片自动填入,或自己发挥)"
        label="▸ 我的回复"
        rows={2}
        data-testid="myreply-input"
      />

      <div className="flex items-center justify-between">
        <Button variant="ink" size="sm" onClick={record} disabled={!their.trim() || !myReply.trim()}>记录本轮</Button>
        <button onClick={goodbye} className="text-xs text-muted transition-colors hover:text-danger">D 离场</button>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Run existing test — must stay green**

```bash
npx jest src/components/ChatInterface.test.tsx
```
Expected: PASS (both: surfaces `boom`; shows `冷却中` when cooled). Note: the minimal session in the test has `targetProfile: { tags: [] }` and `mask: { type: 'insight_lotus' }`, so `hasProfile` is false → the "粘贴对方简介来建画像" link renders; `their-input` / `generate-btn` remain always visible. The `/boom/` error renders inside `Banner`.

- [ ] **Step 3: Typecheck + full suite + lint**

```bash
npx tsc --noEmit && npx jest && npm run lint
```
Expected: all green.

- [ ] **Step 4: Commit**

```bash
git add src/components/ChatInterface.tsx
git commit -m "feat(ui): focus-column layout + context chip bar in ChatInterface

Co-Authored-By: Claude <noreply@anthropic.com>"
```

---

## Task 10: Refactor `SessionList` (sidebar)

**Files:**
- Modify: `src/components/SessionList.tsx`

- [ ] **Step 1: Replace the file**

```tsx
'use client';
import Link from 'next/link';
import { useSessionStore } from '@/store/sessionStore';

export function SessionList() {
  const { sessions, activeId, setActive, create, remove } = useSessionStore();
  return (
    <aside className="flex w-44 shrink-0 flex-col border-r border-border bg-surface">
      <button
        onClick={() => create('新会话')}
        className="m-2 rounded-lg border border-dashed border-border py-1.5 text-xs font-semibold text-muted transition-colors hover:border-accent-border hover:text-foreground"
      >
        ＋ 新建会话
      </button>
      <div className="flex-1 overflow-auto px-1.5">
        {sessions.map(s => (
          <div
            key={s.id}
            onClick={() => setActive(s.id)}
            className={`group flex cursor-pointer items-center justify-between rounded-md px-2.5 py-1.5 text-xs ${
              s.id === activeId ? 'bg-accent-tint font-semibold text-accent-ink' : 'text-muted hover:bg-background hover:text-foreground'
            }`}
          >
            <span className="truncate">{s.status === 'cooled' ? '🧊 ' : ''}{s.name}</span>
            <button
              onClick={(e) => { e.stopPropagation(); remove(s.id); }}
              className="text-muted-2 opacity-0 transition-opacity hover:text-danger group-hover:opacity-100"
              aria-label={`删除 ${s.name}`}
            >
              ×
            </button>
          </div>
        ))}
      </div>
      <div className="m-2 flex flex-col gap-1 border-t border-border pt-2">
        <Link href="/settings" className="rounded-md px-2.5 py-1.5 text-center text-xs text-muted transition-colors hover:bg-background hover:text-foreground">⚙ 设置</Link>
      </div>
    </aside>
  );
}
```

- [ ] **Step 2: Typecheck + lint**

```bash
npx tsc --noEmit && npm run lint
```
Expected: clean.

- [ ] **Step 3: Commit**

```bash
git add src/components/SessionList.tsx
git commit -m "feat(ui): minimal sidebar SessionList on tokens

Co-Authored-By: Claude <noreply@anthropic.com>"
```

---

## Task 11: Refactor `HistoryDrawer`

**Files:**
- Modify: `src/components/HistoryDrawer.tsx`

- [ ] **Step 1: Replace the file**

```tsx
'use client';
import { useState } from 'react';
import type { Session } from '@/lib/types';

export function HistoryDrawer({ session }: { session: Session }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)} className="text-xs text-muted underline hover:text-foreground">复盘历史</button>
      {open && (
        <div className="fixed inset-0 z-40 flex justify-end bg-black/40 backdrop-blur-sm" onClick={() => setOpen(false)}>
          <div className="h-full w-80 overflow-auto bg-background p-4 shadow-2xl" onClick={e => e.stopPropagation()}>
            <h3 className="mb-3 text-sm font-semibold">复盘 · {session.name}</h3>
            {session.rounds.length === 0 && <p className="text-xs text-muted">暂无记录</p>}
            {session.rounds.map(r => (
              <div key={r.id} className="mb-3 border-b border-border pb-2">
                <div className="text-xs text-muted">对方:{r.theirMessage}</div>
                <div className="text-sm">我:{r.myReply} <span className="font-mono text-[10px] uppercase tracking-wider text-muted-2">[{r.chosenLevel}]</span></div>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
```

- [ ] **Step 2: Typecheck + lint**

```bash
npx tsc --noEmit && npm run lint
```
Expected: clean.

- [ ] **Step 3: Commit**

```bash
git add src/components/HistoryDrawer.tsx
git commit -m "feat(ui): token-styled HistoryDrawer with backdrop blur

Co-Authored-By: Claude <noreply@anthropic.com>"
```

---

## Task 12: Refactor `SettingsForm` + settings page

**Files:**
- Modify: `src/components/SettingsForm.tsx`, `src/app/settings/page.tsx`

> Preserve `data-testid="api-key-input"`. Keep save/`hasKey` behavior.

- [ ] **Step 1: Replace `SettingsForm.tsx`**

```tsx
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
    <div className="mx-auto max-w-md p-6">
      <h1 className="mb-4 text-lg font-semibold">设置</h1>
      <Card className="flex flex-col gap-3 p-4">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-wider text-muted-2">供应商</span>
          <div className="mt-1 inline-flex rounded-lg border border-border p-0.5">
            {PROVIDERS.map(pv => (
              <button
                key={pv.value}
                onClick={() => setProvider(pv.value)}
                className={`rounded-md px-3 py-1 text-xs ${provider === pv.value ? 'bg-accent text-white' : 'text-muted hover:text-foreground'}`}
              >
                {pv.label}
              </button>
            ))}
          </div>
        </div>
        <Input value={baseUrl} onChange={e => setBaseUrl(e.target.value)} placeholder="Base URL" label="Base URL" />
        <Input value={model} onChange={e => setModel(e.target.value)} placeholder="模型 (如 deepseek-chat)" label="模型" />
        <Input value={apiKey} onChange={e => setApiKey(e.target.value)} type="password" placeholder={hasKey ? '已设置,留空则不修改' : 'API Key'} label="API Key" data-testid="api-key-input" />
        <Button onClick={save}>保存</Button>
        {saved && <div className="text-xs text-green-600">已保存</div>}
        <p className="text-xs text-muted">Key 仅保存在服务端,不会发往浏览器。</p>
      </Card>
    </div>
  );
}
```

- [ ] **Step 2: Replace `settings/page.tsx`**

```tsx
import { SettingsForm } from '@/components/SettingsForm';
import Link from 'next/link';

export default function Page() {
  return (
    <div>
      <div className="border-b border-border px-6 py-3">
        <Link href="/" className="text-xs text-muted hover:text-foreground">← 返回</Link>
      </div>
      <SettingsForm />
    </div>
  );
}
```

- [ ] **Step 3: Typecheck + lint**

```bash
npx tsc --noEmit && npm run lint
```
Expected: clean.

- [ ] **Step 4: Commit**

```bash
git add src/components/SettingsForm.tsx src/app/settings/page.tsx
git commit -m "feat(ui): restyled settings form + segmented provider selector

Co-Authored-By: Claude <noreply@anthropic.com>"
```

---

## Task 13: Refactor `page.tsx` — app shell, topbar, empty state, theme toggle

**Files:**
- Modify: `src/app/page.tsx`

- [ ] **Step 1: Replace the file**

```tsx
'use client';
import { useEffect } from 'react';
import { useSessionStore } from '@/store/sessionStore';
import { SessionList } from '@/components/SessionList';
import { ChatInterface } from '@/components/ChatInterface';
import { HistoryDrawer } from '@/components/HistoryDrawer';
import { ThemeToggle } from '@/components/ui';

export default function Home() {
  const { sessions, activeId, load, create } = useSessionStore();
  useEffect(() => { load(); }, [load]);
  const active = sessions.find(s => s.id === activeId);

  return (
    <div className="flex h-screen">
      <SessionList />
      <main className="flex-1 overflow-auto">
        {active ? (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between border-b border-border px-5 py-2.5">
              <div className="flex items-baseline gap-2">
                <h1 className="text-sm font-semibold">{active.name}</h1>
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted-2">第 {active.rounds.length + 1} 轮 · {active.status}</span>
              </div>
              <div className="flex items-center gap-3">
                <HistoryDrawer session={active} />
                <ThemeToggle />
              </div>
            </div>
            <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-3 p-5">
              <ChatInterface session={active} />
            </div>
          </div>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-3">
            <p className="text-sm text-muted">还没有会话</p>
            <button onClick={() => create('新会话')} className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-strong">开始第一场对话</button>
            <ThemeToggle />
          </div>
        )}
      </main>
    </div>
  );
}
```

- [ ] **Step 2: Typecheck + full suite + lint**

```bash
npx tsc --noEmit && npx jest && npm run lint
```
Expected: all green.

- [ ] **Step 3: Commit**

```bash
git add src/app/page.tsx
git commit -m "feat(ui): app shell with topbar, empty state, theme toggle

Co-Authored-By: Claude <noreply@anthropic.com>"
```

---

## Task 14: Final verification + production build

**Files:** none

- [ ] **Step 1: Full gate**

```bash
npx tsc --noEmit && npx jest && npm run lint && npm run build
```
Expected: tsc clean; all tests pass (original 16 + ThemeToggle); lint clean; `next build` succeeds.

- [ ] **Step 2: Manual smoke (run dev, click through)**

```bash
npm run dev
```
Open http://localhost:3000 and confirm:
- Light mode renders with indigo accent, Inter text, mono labels.
- 🌙 toggle flips to dark (plum-ink bg) and persists on reload.
- Create a session → empty-profile chip bar shows "粘贴对方简介来建画像"; their-input + 生成回复 present.
- Generate flow: enter a message, click 生成回复 (needs a configured key in 设置; otherwise expect the sanitized error Banner — that's correct behavior).
- Selecting a reply card highlights it (indigo left bar + tint) and fills my-reply.
- Cooled session (D 离场) shows the 🧊 冷却中 banner and A/B cards.
- 复盘 drawer opens with backdrop blur.

- [ ] **Step 3: If all green, no extra commit** (Task 13 was the last code commit). Report completion with the branch name `feat/frontend-redesign`.

---

## Self-review notes (for the executing agent)

- **Spec coverage:** tokens (T1), fonts/dark (T2), all primitives (T3–T6), ReplyCard active (T7), Profile/Mask (T8), focus-column + chip bar (T9), sidebar (T10), drawer (T11), settings (T12), app shell + toggle (T13), verify (T14). Every spec section maps to a task.
- **Test contracts preserved:** `their-input`, `generate-btn`, `myreply-input`, `card-{slot}`, `raw-input`, `extract-btn`, `custom-mask-input`, `api-key-input`; strings `冷却中`, `已复制,去发给他/她`. ProfileBuilder/MaskSelector kept as full standalone editors so their isolation tests pass; the collapse is composition-level in ChatInterface.
- **Type consistency:** `Button`/`Card`/`Input`/`Textarea`/`Chip`/`Banner`/`Skeleton`/`IconButton`/`ThemeToggle` props match across all consuming tasks. `ReplyCard` gains optional `active` only.
