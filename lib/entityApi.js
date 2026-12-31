import apiClient from './apiClient';
import { extractServerMessage } from './errorMessage';

/**
 * Fetches a page of records.
 *
 * Sends Spring-Data-style pagination params (`page` is 0-indexed, `size`)
 * plus whatever filter params are active. Adjust here if your backend
 * expects different param names or a different pageable response shape.
 */
export async function listEntities(apiPath, { page = 0, size = 10, filters = {} } = {}) {
  const params = { page, size, ...filters };
  const res = await apiClient.get(apiPath, { params });
  const data = res.data;

  // Spring Page<T> shape: { content, totalElements, totalPages, number, size }
  if (data && Array.isArray(data.content)) {
    return {
      rows: data.content,
      totalElements: data.totalElements ?? data.content.length,
      totalPages: data.totalPages ?? 1,
      page: data.number ?? page,
      size: data.size ?? size,
    };
  }

  // Plain array fallback (no server-side pagination)
  if (Array.isArray(data)) {
    return { rows: data, totalElements: data.length, totalPages: 1, page: 0, size: data.length };
  }

  // { items, total } style fallback
  if (Array.isArray(data?.items)) {
    return {
      rows: data.items,
      totalElements: data.total ?? data.items.length,
      totalPages: data.totalPages ?? Math.ceil((data.total ?? data.items.length) / size),
      page,
      size,
    };
  }

  return { rows: [], totalElements: 0, totalPages: 1, page: 0, size };
}

export async function getEntityById(apiPath, id) {
  const res = await apiClient.get(`${apiPath}/${id}`);
  return res.data;
}

export async function createEntity(apiPath, payload) {
  const res = await apiClient.post(apiPath, payload);
  return res.data;
}

export async function updateEntity(apiPath, id, payload) {
  const res = await apiClient.put(`${apiPath}/${id}`, payload);
  return res.data;
}

export async function deleteEntity(apiPath, id) {
  const res = await apiClient.delete(`${apiPath}/${id}`);
  return res.data;
}

/** Creates the bill and saves the returned PDF. Throws an Error with the server's message. */
export async function downloadBill(apiPath, id, code) {
  let res;
  try {
    res = await apiClient.post(`${apiPath}/${id}/bill`, null, {
      responseType: 'blob',
      suppressErrorBanner: true,
    });
  } catch (err) {
    // with responseType 'blob' the error body arrives as a blob too
    let message = null;
    try {
      message = extractServerMessage(JSON.parse(await err.response.data.text()));
    } catch {
      // no readable body
    }
    throw new Error(message || 'Could not generate the bill.');
  }
  const url = URL.createObjectURL(res.data);
  const link = document.createElement('a');
  link.href = url;
  link.download = `bill-${code}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function voidBill(apiPath, id) {
  await apiClient.delete(`${apiPath}/${id}/bill`);
}

/**
 * Loads options for a <select> form field from a related resource
 * (e.g. /operators -> [{id, name}, ...]). Normalises a few common
 * response shapes into { value, label } pairs.
 */
export async function fetchOptions(endpoint) {
  const res = await apiClient.get(endpoint, {
    params: { size: 1000 },
    suppressErrorBanner: true,
  });
  const data = res.data;
  const list = Array.isArray(data) ? data : data?.content || data?.items || [];

  return list.map((item) => ({
    value: item.id ?? item.value,
    label: item.name ?? item.label ?? item.title ?? item.username ?? item.code ?? String(item.id),
  }));
}

/** Best-effort summary fetch (e.g. cheque totals) — silently ignored if absent. */
export async function fetchSummary(endpoint) {
  try {
    const res = await apiClient.get(endpoint, { suppressErrorBanner: true });
    return res.data;
  } catch {
    return null;
  }
}
