'use client';

import { useEffect, useState } from 'react';
import { Search, X, SlidersHorizontal } from 'lucide-react';
import { fetchOptions } from '@/lib/entityApi';

export default function FilterBar({ filters, values, onApply, onClear }) {
  const [draft, setDraft] = useState(values);
  const [options, setOptions] = useState({});

  useEffect(() => {
    filters
      .filter((f) => f.optionsEndpoint)
      .forEach((f) => {
        fetchOptions(f.optionsEndpoint)
          .then((list) => setOptions((prev) => ({ ...prev, [f.key]: list })))
          .catch(() => {});
      });
  }, [filters]);

  function handleChange(key, value) {
    setDraft((prev) => ({ ...prev, [key]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    onApply(draft);
  }

  function handleClear() {
    const empty = {};
    setDraft(empty);
    onClear();
  }

  const hasValues = Object.values(values).some((v) => v);

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-card sm:flex-row sm:flex-wrap sm:items-end"
    >
      <div className="hidden items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400 sm:flex">
        <SlidersHorizontal size={14} />
        Filters
      </div>

      {filters.map((f) => (
        <div key={f.key} className="flex-1 min-w-[160px] sm:max-w-[220px]">
          <label className="label-text">{f.label}</label>
          {f.type === 'select' ? (
            <select
              className="input-field"
              value={draft[f.key] || ''}
              onChange={(e) => handleChange(f.key, e.target.value)}
            >
              <option value="">All</option>
              {(f.options || options[f.key] || []).map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          ) : f.type === 'date' ? (
            <input
              type="date"
              className="input-field"
              value={draft[f.key] || ''}
              onChange={(e) => handleChange(f.key, e.target.value)}
            />
          ) : (
            <div className="relative">
              <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder={f.placeholder || `Search ${f.label.toLowerCase()}…`}
                className="input-field pl-9"
                value={draft[f.key] || ''}
                onChange={(e) => handleChange(f.key, e.target.value)}
              />
            </div>
          )}
        </div>
      ))}

      <div className="flex gap-2 sm:ml-auto">
        <button type="submit" className="btn-primary btn-sm">
          Apply
        </button>
        {hasValues && (
          <button type="button" onClick={handleClear} className="btn-secondary btn-sm">
            <X size={14} /> Clear
          </button>
        )}
      </div>
    </form>
  );
}
