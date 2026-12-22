import { apiRequest } from './api';

export async function listAdminPages({ signal } = {}) {
  const data = await apiRequest('/admin/pages', { credentials: 'include', signal });
  return Array.isArray(data?.pages) ? data.pages : [];
}

export async function getAdminPage(pageKey, { signal } = {}) {
  const data = await apiRequest(`/admin/pages/${encodeURIComponent(pageKey)}`, {
    credentials: 'include',
    signal,
  });
  return data?.page || null;
}

export async function savePageDraft(pageKey, draft) {
  const data = await apiRequest(`/admin/pages/${encodeURIComponent(pageKey)}/draft`, {
    method: 'PUT',
    body: draft,
    credentials: 'include',
  });
  return data?.page || null;
}

export async function previewPage(pageKey, draftOverride) {
  const data = await apiRequest(`/admin/pages/${encodeURIComponent(pageKey)}/preview`, {
    method: 'POST',
    body: draftOverride || {},
    credentials: 'include',
  });
  return data?.preview || null;
}

export async function publishPage(pageKey) {
  const data = await apiRequest(`/admin/pages/${encodeURIComponent(pageKey)}/publish`, {
    method: 'POST',
    credentials: 'include',
  });
  return data?.page || null;
}
