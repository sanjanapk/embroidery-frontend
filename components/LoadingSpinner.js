export default function LoadingSpinner({ label }) {
  return (
    <div className="flex flex-col items-center gap-3 text-slate-400">
      <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-slate-200 border-t-brand-600" />
      {label ? <p className="text-sm font-medium">{label}</p> : null}
    </div>
  );
}
