'use client';

import { ArrowLeft, Building2, LogOut, UserCircle2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function Navbar({ title, showBack = false, backHref = '/dashboard' }) {
  const router = useRouter();
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3 min-w-0">
          {showBack ? (
            <button
              onClick={() => router.push(backHref)}
              aria-label="Back"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-navy-700 hover:bg-slate-100"
            >
              <ArrowLeft size={19} />
            </button>
          ) : (
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-800 text-white">
              <Building2 size={17} />
            </span>
          )}
          <h1 className="truncate text-base font-bold text-navy-800 sm:text-lg">{title}</h1>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden items-center gap-2 text-sm text-slate-500 sm:flex">
            <UserCircle2 size={18} />
            <span className="font-medium text-slate-700">{user?.username}</span>
            {user?.roles?.length ? (
              <span className="rounded-full bg-brand-100 px-2 py-0.5 text-xs font-semibold text-brand-700">
                {user.roles[0]}
              </span>
            ) : null}
          </div>
          <button
            onClick={logout}
            className="btn-secondary btn-sm"
            aria-label="Logout"
          >
            <LogOut size={15} />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
