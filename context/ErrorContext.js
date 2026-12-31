'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { errorBus } from '@/lib/eventBus';

const ErrorContext = createContext(null);
let idCounter = 0;

export function ErrorProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef({});

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    if (timers.current[id]) {
      clearTimeout(timers.current[id]);
      delete timers.current[id];
    }
  }, []);

  const showError = useCallback(
      (message) => {
        const id = ++idCounter;
        const safeMessage = typeof message === 'string' && message ? message : 'Something went wrong.';
        setToasts((prev) => [...prev, { id, message: safeMessage }]);
        timers.current[id] = setTimeout(() => dismiss(id), 6000);
      },
      [dismiss]
  );

  useEffect(() => {
    const unsubscribe = errorBus.subscribe((evt) => {
      showError(evt?.message || 'Something went wrong.');
    });
    return unsubscribe;
  }, [showError]);

  return (
      <ErrorContext.Provider value={{ showError }}>
        {children}
        <ErrorBannerStack toasts={toasts} onDismiss={dismiss} />
      </ErrorContext.Provider>
  );
}

function ErrorBannerStack({ toasts, onDismiss }) {
  if (toasts.length === 0) return null;
  return (
      <div className="fixed top-4 right-4 z-[100] flex w-[min(380px,calc(100vw-2rem))] flex-col gap-2">
        {toasts.map((t) => (
            <div
                key={t.id}
                role="alert"
                className="flex items-start gap-3 rounded-xl border border-status-rejectedBorder bg-status-rejectedBg px-4 py-3 shadow-cardLg animate-fadeIn"
            >
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-status-rejectedText text-[11px] font-bold text-white">
            !
          </span>
              <p className="flex-1 text-sm font-medium leading-snug text-status-rejectedText">{t.message}</p>
              <button
                  onClick={() => onDismiss(t.id)}
                  aria-label="Dismiss"
                  className="shrink-0 text-status-rejectedText/60 hover:text-status-rejectedText"
              >
                ✕
              </button>
            </div>
        ))}
      </div>
  );
}

export function useErrorBanner() {
  const ctx = useContext(ErrorContext);
  if (!ctx) throw new Error('useErrorBanner must be used within ErrorProvider');
  return ctx;
}
