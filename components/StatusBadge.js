const TONE_MAP = {
  PENDING: 'pending',
  IN_PROGRESS: 'pending',
  ACTIVE: 'approved',
  APPROVED: 'approved',
  COMPLETED: 'approved',
  INACTIVE: 'rejected',
  REJECTED: 'rejected',
  CANCELLED: 'rejected',
  MAINTENANCE: 'pending',
};

const TONE_CLASSES = {
  pending: 'bg-status-pendingBg text-status-pendingText border-status-pendingBorder',
  approved: 'bg-status-approvedBg text-status-approvedText border-status-approvedBorder',
  rejected: 'bg-status-rejectedBg text-status-rejectedText border-status-rejectedBorder',
  neutral: 'bg-slate-100 text-slate-600 border-slate-300',
};

function titleCase(value) {
  return String(value)
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function StatusBadge({ value }) {
  if (!value) return <span className="text-slate-400">—</span>;
  const tone = TONE_MAP[String(value).toUpperCase()] || 'neutral';

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${TONE_CLASSES[tone]}`}
    >
      {titleCase(value)}
    </span>
  );
}
