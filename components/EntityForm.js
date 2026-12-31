'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Save, X } from 'lucide-react';
import { fetchOptions, getEntityById, createEntity, updateEntity } from '@/lib/entityApi';
import { toDateInputValue } from '@/lib/format';
import { extractServerMessage } from '@/lib/errorMessage';
import LoadingSpinner from './LoadingSpinner';

export default function EntityForm({ entity, recordId }) {
  const router = useRouter();
  const isEditMode = !!recordId;

  const [values, setValues] = useState({});
  const [options, setOptions] = useState({}); // { fieldKey: [{value,label}] }
  const [loadingRecord, setLoadingRecord] = useState(isEditMode);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');

  // Load dropdown options for any select fields backed by another resource.
  useEffect(() => {
    let active = true;
    async function loadOptions() {
      const selectFields = entity.formFields.filter((f) => f.type === 'select' && f.optionsEndpoint);
      const entries = await Promise.all(
          selectFields.map(async (f) => {
            try {
              const opts = await fetchOptions(f.optionsEndpoint);
              return [f.key, opts];
            } catch {
              return [f.key, []];
            }
          })
      );
      if (active) {
        setOptions(Object.fromEntries(entries));
        setLoadingOptions(false);
      }
    }
    loadOptions();
    return () => {
      active = false;
    };
  }, [entity.formFields]);

  // Load the existing record when editing.
  useEffect(() => {
    if (!isEditMode) return;
    let active = true;
    getEntityById(entity.apiPath, recordId)
        .then((data) => {
          if (!active) return;
          const normalised = {};
          entity.formFields.forEach((f) => {
            const raw = data[f.key];
            normalised[f.key] = f.type === 'date' ? toDateInputValue(raw) : raw ?? '';
          });
          setValues(normalised);
        })
        .catch(() => {})
        .finally(() => {
          if (active) setLoadingRecord(false);
        });
    return () => {
      active = false;
    };
  }, [isEditMode, recordId, entity.apiPath, entity.formFields]);

  function handleChange(key, value) {
    setValues((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  // Fields with `showWhen` only apply when the other field has the given value.
  function isVisible(f) {
    if (f.createOnly && isEditMode) return false;
    if (f.editOnly && !isEditMode) return false;
    return Object.entries(f.showWhen || {}).every(([key, expected]) => values[key] === expected);
  }
  function validate() {
    const errors = {};
    entity.formFields.forEach((f) => {
      if (!isVisible(f)) return;
      if (f.required && (values[f.key] === undefined || values[f.key] === '' || values[f.key] === null)) {
        errors[f.key] = `${f.label} is required.`;
      }
    });
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');
    if (!validate()) return;

    const payload = {};
    entity.formFields.forEach((f) => {
      if (f.createOnly && isEditMode) return;
      let v = isVisible(f) ? values[f.key] ?? '' : '';
      if (f.type === 'number' && v !== '' && v != null) v = Number(v);
      payload[f.key] = v === '' ? null : v;
    });

    setSubmitting(true);
    try {
      if (isEditMode) {
        await updateEntity(entity.apiPath, recordId, payload);
      } else {
        await createEntity(entity.apiPath, payload);
      }
      router.push(`/${entity.slug}`);
    } catch (err) {
      setFormError(
          extractServerMessage(err?.response?.data) ||
          'Could not save this record. Please check the fields and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loadingRecord || loadingOptions) {
    return (
        <div className="card flex justify-center py-16">
          <LoadingSpinner label="Loading form…" />
        </div>
    );
  }

  return (
      <form onSubmit={handleSubmit} className="card flex flex-col gap-5 p-5 sm:p-7">
        {formError ? (
            <p className="rounded-lg bg-status-rejectedBg px-3.5 py-2.5 text-sm font-medium text-status-rejectedText">
              {formError}
            </p>
        ) : null}

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {entity.formFields
              .filter(isVisible)
              .map((f) => (
                  <div key={f.key}>
                    <label className="label-text" htmlFor={f.key}>
                      {f.label}
                      {f.required && !(f.optionalOnEdit && isEditMode) ? <span className="text-status-rejectedText"> *</span> : null}
                    </label>

                    {f.type === 'select' ? (
                        <select
                            id={f.key}
                            className="input-field"
                            value={values[f.key] ?? ''}
                            onChange={(e) => handleChange(f.key, e.target.value)}
                        >
                          <option value="">Select {f.label.toLowerCase()}…</option>
                          {(f.options || options[f.key] || []).map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                          ))}
                        </select>
                    ) : f.type === 'number' ? (
                        <input
                            id={f.key}
                            type="number"
                            step="any"
                            className="input-field"
                            value={values[f.key] ?? ''}
                            onChange={(e) => handleChange(f.key, e.target.value)}
                        />
                    ) : f.type === 'date' ? (
                        <input
                            id={f.key}
                            type="date"
                            className="input-field"
                            value={values[f.key] ?? ''}
                            onChange={(e) => handleChange(f.key, e.target.value)}
                        />
                    ) : (
                        <input
                            id={f.key}
                            type={f.key === 'password' ? 'password' : 'text'}
                            disabled={f.readOnly}
                            className="input-field"
                            value={values[f.key] ?? ''}
                            onChange={(e) => handleChange(f.key, e.target.value)}
                        />
                    )}

                    {fieldErrors[f.key] ? (
                        <p className="mt-1 text-xs font-medium text-status-rejectedText">{fieldErrors[f.key]}</p>
                    ) : null}
                  </div>
              ))}
        </div>

        <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-5">
          <button type="button" className="btn-secondary" onClick={() => router.push(`/${entity.slug}`)}>
            <X size={16} /> Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            {isEditMode ? 'Save Changes' : 'Create'}
          </button>
        </div>
      </form>
  );
}
