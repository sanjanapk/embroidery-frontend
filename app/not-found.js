'use client';

import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex h-screen flex-col items-center justify-center gap-3 bg-slate-50 px-6 text-center">
      <h1 className="text-2xl font-bold text-navy-800">Page not found</h1>
      <p className="max-w-sm text-sm text-slate-500">
        That module doesn&apos;t exist. Head back to the menu to pick a valid one.
      </p>
      <Link href="/dashboard" className="btn-primary mt-2">
        Back to menu
      </Link>
    </div>
  );
}
