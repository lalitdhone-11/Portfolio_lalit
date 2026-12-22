import { apiRequest } from './api';

export function sendConsentDecision(payload) {
  return apiRequest('/analytics/consent', {
    method: 'POST',
    body: payload,
  });
}

export function ensureAnalyticsSession(payload) {
  return apiRequest('/analytics/session', {
    method: 'POST',
    body: payload,
  });
}

export function recordAnalyticsPageView(payload) {
  return apiRequest('/analytics/pageview', {
    method: 'POST',
    body: payload,
  });
}

export function withdrawAnalyticsConsent(visitorId) {
  return apiRequest('/analytics/withdraw', {
    method: 'POST',
    body: { visitorId },
  });
}
