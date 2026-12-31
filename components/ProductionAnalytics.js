'use client';

import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import LoadingSpinner from './LoadingSpinner';
import apiClient from '@/lib/apiClient';
import { listEntities } from '@/lib/entityApi';
import { formatCurrency, formatNumber } from '@/lib/format';

const RANGES = [
  { key: '7', label: '7 Days' },
  { key: '30', label: '30 Days' },
  { key: 'year', label: 'Year' },
];

/** yyyy-MM-dd in local time (toISOString would shift the day by the UTC offset). */
function isoDate(d) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Date window for a range; "year" covers the last 12 months. */
function getPeriod(range) {
  const today = new Date();
  const y = today.getFullYear();
  const m = today.getMonth();
  const from = range === 'year' ? new Date(y, m - 11, 1) : new Date(y, m, today.getDate() - Number(range) + 1);
  return { from: isoDate(from), to: isoDate(today) };
}function useReport(path, from, to, refreshKey) {
  const [state, setState] = useState({ rows: [], loading: true });

  useEffect(() => {
    let active = true;
    setState({ rows: [], loading: true });
    apiClient
      .get(`/daily-production/${path}`, { params: { from, to } })
      .then((res) => active && setState({ rows: res.data, loading: false }))
      .catch(() => active && setState({ rows: [], loading: false }));
    return () => {
      active = false;
    };
  }, [path, from, to, refreshKey]);

  return state;
}

function ProductionChart({ title, path, from, to, refreshKey }) {
  const { rows, loading } = useReport(path, from, to, refreshKey);
  return (
    <div className="card p-5">
      <h3 className="mb-4 text-sm font-bold text-navy-800">{title}</h3>
      <div className="flex h-72 items-center justify-center">
        {loading ? (
          <LoadingSpinner label="Loading chart..." />
        ) : rows.length === 0 ? (
          <p className="text-sm text-slate-400">No production in this period.</p>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rows}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={formatNumber} width={70} />
              <Tooltip formatter={(v) => formatCurrency(v)} />
              <Bar dataKey="value" name="Value" fill="#6d28d9" maxBarSize={56} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}function MachineTable({ refreshKey }) {
  const [date, setDate] = useState(() => isoDate(new Date()));
  const [machines, setMachines] = useState([]);
  const { rows, loading } = useReport('stats', date, date, refreshKey);

  useEffect(() => {
    listEntities('/machines', { size: 1000 })
      .then((res) => setMachines(res.rows.map((m) => m.code)))
      .catch(() => {});
  }, []);

  // Every machine is listed, including those with no production on the date.
  const names = [...new Set([...machines, ...rows.map((r) => r.machine)])].filter(Boolean).sort();
  const totals = names.map((name) => {
    const own = rows.filter((r) => r.machine === name);
    const sum = (key) => own.reduce((total, r) => total + r[key], 0);
    return { name, minutes: sum('minutes'), quantity: sum('quantity'), value: sum('value') };
  });

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap items-end justify-between gap-3 p-5">
        <h3 className="text-sm font-bold text-navy-800">Machine production by date</h3>
        <div>
          <label className="label-text" htmlFor="machine-date">Date</label>
          <input
            id="machine-date"
            type="date"
            className="input-field"
            value={date}
            onChange={(e) => e.target.value && setDate(e.target.value)}
          />
        </div>
      </div>
      <div className="table-scroll overflow-x-auto">
        <table className="w-full min-w-[480px] text-left text-sm">
          <thead>
            <tr className="border-y border-slate-100 bg-slate-50/70">
              {['Machine', 'Time', 'Quantity', 'Value'].map((label) => (
                <th key={label} className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-navy-700">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={4} className="py-10">
                  <div className="flex justify-center">
                    <LoadingSpinner label="Loading…" />
                  </div>
                </td>
              </tr>
            ) : totals.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-10 text-center text-slate-400">No machines found.</td>
              </tr>
            ) : (
              totals.map((t) => (
                <tr key={t.name} className="border-b border-slate-50 text-slate-700 last:border-0">
                  <td className="px-4 py-3">{t.name}</td>
                  <td className="px-4 py-3">{`${Math.floor(t.minutes / 60)}h ${t.minutes % 60}m`}</td>
                  <td className="px-4 py-3">{formatNumber(t.quantity)}</td>
                  <td className="px-4 py-3">{formatCurrency(t.value)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function ProductionAnalytics({ refreshKey }) {
  const [range, setRange] = useState('7');
  const { from, to } = getPeriod(range);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex justify-end gap-2">
        {RANGES.map((r) => (
          <button
            key={r.key}
            type="button"
            onClick={() => setRange(r.key)}
            className={`btn-sm ${range === r.key ? 'btn-primary' : 'btn-secondary'}`}
          >
            {r.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ProductionChart
          title="Production value by machine"
          path="value-by-machine"
          from={from}
          to={to}
          refreshKey={refreshKey}
        />
        <ProductionChart
          title="Production value by operator"
          path="value-by-operator"
          from={from}
          to={to}
          refreshKey={refreshKey}
        />
      </div>

      <MachineTable refreshKey={refreshKey} />
    </div>
  );
}

