import { apiRequest } from './api';

const CACHE_TTL_MS = 15 * 1000;
const responseCache = new Map();
const inFlightRequests = new Map();

function buildRangeQuery({ range = '30d', from, to } = {}) {
  const params = new URLSearchParams();
  params.set('range', range);
  if (range === 'custom') {
    if (from) params.set('from', from);
    if (to) params.set('to', to);
  }
  return `?${params.toString()}`;
}

export function clearAnalyticsCache() {
  responseCache.clear();
}

async function cachedGet(path, { bypassCache = false, signal } = {}) {
  const now = Date.now();
  if (!bypassCache) {
    const cached = responseCache.get(path);
    if (cached && now - cached.timestamp < CACHE_TTL_MS) {
      return cached.data;
    }
    const existingPromise = inFlightRequests.get(path);
    if (existingPromise) {
      return existingPromise;
    }
  }

  const requestPromise = apiRequest(path, { credentials: 'include', signal })
    .then((data) => {
      responseCache.set(path, { data, timestamp: Date.now() });
      return data;
    })
    .finally(() => {
      inFlightRequests.delete(path);
    });

  if (!bypassCache) {
    inFlightRequests.set(path, requestPromise);
  }
  return requestPromise;
}

export async function getAnalyticsOverview(query, options = {}) {
  const data = await cachedGet(`/admin/analytics/overview${buildRangeQuery(query)}`, options);
  return data?.overview || null;
}

export async function getAnalyticsTrends(query, options = {}) {
  const data = await cachedGet(`/admin/analytics/trends${buildRangeQuery(query)}`, options);
  return Array.isArray(data?.trends) ? data.trends : [];
}

export async function getAnalyticsPages(query, options = {}) {
  const data = await cachedGet(`/admin/analytics/pages${buildRangeQuery(query)}`, options);
  return Array.isArray(data?.pages) ? data.pages : [];
}

export async function getAnalyticsSources(query, options = {}) {
  const data = await cachedGet(`/admin/analytics/sources${buildRangeQuery(query)}`, options);
  return Array.isArray(data?.sources) ? data.sources : [];
}

export async function getAnalyticsDevices(query, options = {}) {
  const data = await cachedGet(`/admin/analytics/devices${buildRangeQuery(query)}`, options);
  return Array.isArray(data?.devices) ? data.devices : [];
}

export async function getAnalyticsBrowsers(query, options = {}) {
  const data = await cachedGet(`/admin/analytics/browsers${buildRangeQuery(query)}`, options);
  return Array.isArray(data?.browsers) ? data.browsers : [];
}

export async function getAnalyticsOs(query, options = {}) {
  const data = await cachedGet(`/admin/analytics/operating-systems${buildRangeQuery(query)}`, options);
  return Array.isArray(data?.operatingSystems) ? data.operatingSystems : [];
}

export async function getPrivacySettings(options = {}) {
  const data = await cachedGet('/admin/analytics/privacy', options);
  return data?.privacy || null;
}

export async function updatePrivacySettings(payload) {
  const data = await apiRequest('/admin/analytics/privacy', {
    method: 'PUT',
    body: payload,
    credentials: 'include',
  });
  clearAnalyticsCache();
  return data?.privacy || null;
}

export async function runAnalyticsCleanup() {
  const data = await apiRequest('/admin/analytics/cleanup', {
    method: 'POST',
    credentials: 'include',
  });
  clearAnalyticsCache();
  return data;
}
