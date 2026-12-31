'use client';

import { AlertTriangle, Loader2, X } from 'lucide-react';

export default function ConfirmDeleteModal({ open, itemLabel, onConfirm, onCancel, deleting }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-900/40 px-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-cardLg">
        <div className="flex items-start justify-between">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-status-rejectedBg text-status-rejectedText">
            <AlertTriangle size={20} />
          </span>
          <button onClick={onCancel} className="text-slate-400 hover:text-slate-600" aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <h2 className="mt-4 text-lg font-bold text-navy-800">Delete this record?</h2>
        <p className="mt-1.5 text-sm text-slate-500">
          {itemLabel ? (
            <>
              This will permanently remove <span className="font-semibold text-slate-700">{itemLabel}</span>. This
              action cannot be undone.
            </>
          ) : (
            'This action cannot be undone.'
          )}
        </p>

        <div className="mt-6 flex justify-end gap-2.5">
          <button onClick={onCancel} className="btn-secondary" disabled={deleting}>
            Cancel
          </button>
          <button onClick={onConfirm} className="btn-danger" disabled={deleting}>
            {deleting ? <Loader2 size={16} className="animate-spin" /> : null}
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
