'use client';

import { useEffect, useState } from 'react';
import { fetchSummary } from '@/lib/entityApi';
import { formatCurrency } from '@/lib/format';

const TONE_CLASSES = {
  pending: 'bg-status-pendingBg text-status-pendingText',
  approved: 'bg-status-approvedBg text-status-approvedText',
  rejected: 'bg-status-rejectedBg text-status-rejectedText',
};

export default function SummaryCards({ summaryConfig }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    let active = true;
    fetchSummary(summaryConfig.endpoint).then((res) => {
      if (active) setData(res);
    });
    return () => {
      active = false;
    };
  }, [summaryConfig.endpoint]);

  if (!data) return null;

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {summaryConfig.cards.map((card) => (
        <div key={card.key} className={`rounded-2xl px-5 py-4 text-center ${TONE_CLASSES[card.tone] || 'bg-slate-50 text-slate-700'}`}>
          <p className="text-xl font-extrabold sm:text-2xl">{formatCurrency(data[card.key])}</p>
          <p className="mt-0.5 text-xs font-semibold opacity-80">
            {data[card.countKey] ?? 0} {card.label}
          </p>
        </div>
      ))}
    </div>
  );
}
