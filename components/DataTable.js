'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import FilterBar from './FilterBar';
import Pagination from './Pagination';
import StatusBadge from './StatusBadge';
import SummaryCards from './SummaryCards';
import ConfirmDeleteModal from './ConfirmDeleteModal';
import LoadingSpinner from './LoadingSpinner';
import { listEntities, deleteEntity, downloadBill, voidBill } from '@/lib/entityApi';
import { formatCurrency, formatDate, formatNumber } from '@/lib/format';
import { useAuth } from '@/context/AuthContext';
import { roleAllows } from '@/lib/entityConfig';

const PAGE_SIZE = 10;

export default function DataTable({ entity, onDeleted }) {
  const router = useRouter();
  const { user } = useAuth();
  const canWrite = roleAllows(entity.writeRoles, user?.roles);

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [filterValues, setFilterValues] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(
    async (targetPage, activeFilters) => {
      setLoading(true);
      try {
        const cleanFilters = Object.fromEntries(
          Object.entries(activeFilters).filter(([, v]) => v !== '' && v != null)
        );
        const res = await listEntities(entity.apiPath, {
          page: targetPage,
          size: PAGE_SIZE,
          filters: cleanFilters,
        });
        setRows(res.rows);
        setTotalPages(res.totalPages);
        setTotalElements(res.totalElements);
        setPage(res.page);
      } catch {
        setRows([]);
      } finally {
        setLoading(false);
      }
    },
    [entity.apiPath]
  );

  useEffect(() => {
    load(0, {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entity.apiPath]);

  function handleApplyFilters(values) {
    setFilterValues(values);
    load(0, values);
  }

  function handleClearFilters() {
    setFilterValues({});
    load(0, {});
  }

  function handlePageChange(nextPage) {
    if (nextPage < 0 || nextPage >= Math.max(totalPages, 1)) return;
    load(nextPage, filterValues);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteEntity(entity.apiPath, deleteTarget.id);
      setDeleteTarget(null);
      onDeleted?.();
      const isLastRowOnPage = rows.length === 1 && page > 0;
      load(isLastRowOnPage ? page - 1 : page, filterValues);
    } catch {
      // error banner already shown by the global axios interceptor
    } finally {
      setDeleting(false);
    }
  }

  const [billingId, setBillingId] = useState(null);
  const [billError, setBillError] = useState('');

  async function generateBill(row) {
    if (!window.confirm(`Generate the bill for order ${row.code}?`)) return;
    setBillingId(row.id);
    setBillError('');
    try {
      await downloadBill(entity.apiPath, row.id, row.code);
    } catch (err) {
      setBillError(err.message);
    } finally {
      setBillingId(null);
      load(page, filterValues);
    }
  }

  async function handleVoidBill(row) {
    if (!window.confirm(`Void the bill for order ${row.code}?`)) return;
    setBillingId(row.id);
    setBillError('');
    try {
      await voidBill(entity.apiPath, row.id);
    } catch {
      // error banner already shown by the global axios interceptor
    } finally {
      setBillingId(null);
      load(page, filterValues);
    }
  }

  function renderCell(col, row) {
    const value = row[col.key];
    switch (col.type) {
      case 'date':
        return formatDate(value);
      case 'currency':
        return formatCurrency(value);
      case 'number':
        return formatNumber(value);
      case 'badge':
        return <StatusBadge value={value} />;
      default:
        return value ?? '—';
    }
  }

  function rowLabel(row) {
    const firstTextCol = entity.columns.find((c) => c.type === 'text');
    return firstTextCol ? row[firstTextCol.key] : `#${row.id}`;
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="card flex flex-col gap-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
              <entity.icon size={20} />
            </span>
            <div>
              <h2 className="text-lg font-bold text-brand-700">{entity.label}</h2>
              <p className="text-sm text-slate-500">
                {totalElements} record{totalElements === 1 ? '' : 's'}
              </p>
            </div>
          </div>

          {canWrite && !entity.noCreate && (
            <button onClick={() => router.push(`/${entity.slug}/new`)} className="btn-primary">
              <Plus size={16} />
              Add New
            </button>
          )}
        </div>

        {entity.summary ? <SummaryCards summaryConfig={entity.summary} /> : null}
      </div>

      <FilterBar
        filters={entity.filters}
        values={filterValues}
        onApply={handleApplyFilters}
        onClear={handleClearFilters}
      />

      {billError ? (
        <p className="rounded-lg bg-status-rejectedBg px-3.5 py-2.5 text-sm font-medium text-status-rejectedText">
          {billError}
        </p>
      ) : null}

      <div className="card overflow-hidden">
        <div className="table-scroll overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70">
                {entity.columns.map((col) => (
                  <th key={col.key} className="whitespace-nowrap px-4 py-3 text-xs font-bold uppercase tracking-wide text-navy-700">
                    {col.label}
                  </th>
                ))}
                {canWrite && (
                  <th className="whitespace-nowrap px-4 py-3 text-right text-xs font-bold uppercase tracking-wide text-navy-700">
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={entity.columns.length + 1} className="py-14">
                    <div className="flex justify-center">
                      <LoadingSpinner label="Loading…" />
                    </div>
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={entity.columns.length + 1} className="py-14 text-center text-sm text-slate-400">
                    No records match your filters yet.
                  </td>
                </tr>
              ) : (
                rows.map((row) => (
                  <tr key={row.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                    {entity.columns.map((col) => (
                      <td key={col.key} className="whitespace-nowrap px-4 py-3.5 text-slate-700">
                        {renderCell(col, row)}
                      </td>
                    ))}
                    {canWrite && (
                      <td className="whitespace-nowrap px-4 py-3.5 text-right">
                        <div className="flex justify-end gap-1.5">
                          <button
                            onClick={() => router.push(`/${entity.slug}/${row.id}`)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-navy-600 hover:bg-navy-50"
                            aria-label="Edit"
                          >
                            <Pencil size={15} />
                          </button>
                          {entity.billing && (
                            <button
                              onClick={() => (row.billed ? handleVoidBill(row) : generateBill(row))}
                              disabled={billingId !== null}
                              className={`btn-sm ${row.billed ? 'btn-danger' : 'btn-secondary'}`}
                            >
                              {row.billed ? 'Void Bill' : 'Generate Bill'}
                            </button>
                          )}
                          {!entity.noDelete && !row.billed && (
                            <button
                              onClick={() => setDeleteTarget(row)}
                              className="flex h-8 w-8 items-center justify-center rounded-lg text-status-rejectedText hover:bg-status-rejectedBg"
                              aria-label="Delete"
                            >
                              <Trash2 size={15} />
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {!loading && rows.length > 0 && (
          <Pagination page={page} totalPages={totalPages} totalElements={totalElements} size={PAGE_SIZE} onPageChange={handlePageChange} />
        )}
      </div>

      <ConfirmDeleteModal
        open={!!deleteTarget}
        itemLabel={deleteTarget ? rowLabel(deleteTarget) : ''}
        deleting={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
