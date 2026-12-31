'use client';

import Link from 'next/link';
import { Lock } from 'lucide-react';

export default function Tile({ entity, enabled }) {
  const Icon = entity.icon;

  const content = (
    <div
      className={`group relative flex flex-col items-center gap-3 rounded-2xl border px-4 py-7 text-center transition-all ${
        enabled
          ? 'cursor-pointer border-slate-100 bg-white shadow-card hover:-translate-y-0.5 hover:shadow-cardLg'
          : 'cursor-not-allowed border-slate-100 bg-slate-50 opacity-60'
      }`}
    >
      <span
        className={`flex h-14 w-14 items-center justify-center rounded-2xl ${
          enabled ? 'bg-brand-100 text-brand-700' : 'bg-slate-200 text-slate-400'
        }`}
      >
        <Icon size={26} />
      </span>
      <span className={`text-sm font-semibold ${enabled ? 'text-navy-800' : 'text-slate-400'}`}>
        {entity.label}
      </span>
      {!enabled && (
        <span className="absolute right-3 top-3 text-slate-400">
          <Lock size={14} />
        </span>
      )}
    </div>
  );

  if (!enabled) {
    return <div title="You don't have access to this module">{content}</div>;
  }

  return <Link href={`/${entity.slug}`}>{content}</Link>;
}
