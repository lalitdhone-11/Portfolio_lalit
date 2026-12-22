import { apiRequest } from './api';

export async function listAdminProjects(
  { category, publicationStatus, featured, page = 1, limit = 20 } = {},
  { signal } = {}
) {
  const params = new URLSearchParams();
  if (category && category !== 'All') params.set('category', category);
  if (publicationStatus && publicationStatus !== 'all') {
    params.set('publicationStatus', publicationStatus);
  }
  if (typeof featured === 'boolean') params.set('featured', String(featured));
  if (page) params.set('page', String(page));
  if (limit) params.set('limit', String(limit));

  const query = params.toString();
  const data = await apiRequest(`/admin/projects${query ? `?${query}` : ''}`, {
    credentials: 'include',
    signal,
  });
  return {
    projects: Array.isArray(data?.projects) ? data.projects : [],
    pagination: data?.pagination || { page, limit, total: 0, totalPages: 1 },
  };
}

export async function getAdminProject(id, { signal } = {}) {
  const data = await apiRequest(`/admin/projects/${encodeURIComponent(id)}`, {
    credentials: 'include',
    signal,
  });
  return data?.project || null;
}

export async function createProject(payload) {
  const data = await apiRequest('/admin/projects', {
    method: 'POST',
    body: payload,
    credentials: 'include',
  });
  return data?.project || null;
}

export async function updateProject(id, payload) {
  const data = await apiRequest(`/admin/projects/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: payload,
    credentials: 'include',
  });
  return data?.project || null;
}

export async function deleteProject(id) {
  return apiRequest(`/admin/projects/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    credentials: 'include',
  });
}

export async function setProjectPublication(id, publicationStatus) {
  const data = await apiRequest(`/admin/projects/${encodeURIComponent(id)}/publish`, {
    method: 'PATCH',
    body: { publicationStatus },
    credentials: 'include',
  });
  return data?.project || null;
}

export async function setProjectFeatured(id, featured) {
  const data = await apiRequest(`/admin/projects/${encodeURIComponent(id)}/feature`, {
    method: 'PATCH',
    body: { featured },
    credentials: 'include',
  });
  return data?.project || null;
}

export async function reorderProjects(items) {
  const data = await apiRequest('/admin/projects/reorder', {
    method: 'PATCH',
    body: { items },
    credentials: 'include',
  });
  return Array.isArray(data?.projects) ? data.projects : [];
}
