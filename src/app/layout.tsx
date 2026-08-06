import './globals.css';
import type { Metadata, Viewport } from 'next';

// Viewport is a separate export in Next 14+ — the in-metadata `viewport` field is deprecated
// (AGENTS.md: heed deprecation notices).
export const metadata: Metadata = { title: '谁懂我的抽象' };
export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="zh"><body className="bg-gray-50 text-gray-900">{children}</body></html>);
}
