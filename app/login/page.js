'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Building2, Eye, EyeOff, Globe, Settings, Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import GeoPattern from '@/components/GeoPattern';

export default function LoginPage() {
  const router = useRouter();
  const { login, status } = useAuth();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (status === 'authenticated') {
      router.replace('/dashboard');
    }
  }, [status, router]);

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');

    if (!username.trim() || !password) {
      setFormError('Please enter both username and password.');
      return;
    }

    setSubmitting(true);
    try {
      await login(username.trim(), password);
      router.push('/dashboard');
    } catch (err) {
      setFormError(err?.response?.data?.message || err.message || 'Invalid username or password.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="relative min-h-screen bg-slate-50 px-4 py-10 sm:px-8">
      <div className="absolute right-4 top-4 flex items-center gap-2 sm:right-8 sm:top-8">
        <button
          aria-label="Settings"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-50 text-amber-500 transition hover:bg-amber-100"
        >
          <Settings size={18} />
        </button>
        <button
          aria-label="Language"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-500 transition hover:bg-blue-100"
        >
          <Globe size={18} />
        </button>
      </div>

      <div className="mx-auto flex max-w-5xl flex-col items-center gap-12 pt-12 lg:flex-row lg:items-center lg:justify-center lg:gap-20 lg:pt-24">
        <div className="flex w-full max-w-md flex-col gap-8">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-800 text-white">
              <Building2 size={20} />
            </span>
            <span className="text-2xl font-extrabold tracking-tight text-navy-800">LSP Embroidery & Screen Printing</span>
          </div>

          <div className="card px-7 py-8 sm:px-9 sm:py-10">
            <h1 className="text-2xl font-bold text-blue-800">Sign In</h1>
            <p className="mt-1.5 text-sm text-slate-500">Enter your credentials to access your account</p>

            <form className="mt-7 flex flex-col gap-4" onSubmit={handleSubmit}>
              <div>
                <input
                  id="username"
                  type="text"
                  autoComplete="username"
                  placeholder="Username"
                  className="input-field"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>

              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Password"
                  className="input-field pr-11"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              {formError ? (
                <p className="-mt-1 text-sm font-medium text-status-rejectedText">{formError}</p>
              ) : null}

              <div className="flex items-center justify-between pt-1 text-sm">
                <label className="flex items-center gap-2 text-slate-600">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-300"
                  />
                  Remember me
                </label>
                <button type="button" className="font-medium text-blue-700 hover:underline">
                  Forgot password?
                </button>
              </div>

              <button type="submit" disabled={submitting} className="btn-primary mt-2 w-full py-3 text-base">
                {submitting ? (
                  <>
                    <Loader2 size={18} className="animate-spin" /> Signing in…
                  </>
                ) : (
                  'Login'
                )}
              </button>
            </form>
          </div>
        </div>

        <GeoPattern className="hidden h-[420px] w-[420px] shadow-cardLg lg:block" />
      </div>
    </main>
  );
}
