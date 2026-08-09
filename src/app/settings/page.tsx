import { SettingsForm } from '@/components/SettingsForm';
import Link from 'next/link';

export default function Page() {
  return (
    <div>
      <div className="border-b border-border px-6 py-3">
        <Link href="/" className="text-xs text-muted hover:text-foreground">
          ← 返回
        </Link>
      </div>
      <SettingsForm />
    </div>
  );
}
