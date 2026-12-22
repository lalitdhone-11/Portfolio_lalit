import { apiRequest } from './api';

export async function fetchPublicSiteSettings({ signal } = {}) {
  const data = await apiRequest('/site-settings', { signal });
  return data?.settings || null;
}

export async function fetchPublishedPage(pageKey, { signal } = {}) {
  const data = await apiRequest(`/pages/${encodeURIComponent(pageKey)}`, { signal });
  return data?.page || null;
}

export async function fetchPublishedProjects(
  { category, featured, page = 1, limit = 12 } = {},
  { signal } = {}
) {
  const params = new URLSearchParams();
  if (category && category !== 'All') params.set('category', category);
  if (typeof featured === 'boolean') params.set('featured', String(featured));
  if (page) params.set('page', String(page));
  if (limit) params.set('limit', String(limit));

  const query = params.toString();
  const data = await apiRequest(`/projects${query ? `?${query}` : ''}`, { signal });
  return {
    projects: Array.isArray(data?.projects) ? data.projects : [],
    pagination: data?.pagination || { page, limit, total: 0, totalPages: 1 },
  };
}

export async function fetchPublishedProjectBySlug(slug, { signal } = {}) {
  const data = await apiRequest(`/projects/${encodeURIComponent(slug)}`, { signal });
  return data?.project || null;
}

export async function fetchVisibleSkills({ signal } = {}) {
  const data = await apiRequest('/skills', { signal });
  return Array.isArray(data?.skills) ? data.skills : [];
}

export async function submitContact(payload, { signal } = {}) {
  return apiRequest('/contact', {
    method: 'POST',
    body: payload,
    signal,
  });
}
