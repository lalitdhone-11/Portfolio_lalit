const SEARCH_ENGINE_HOSTS = [
  'google.',
  'bing.com',
  'duckduckgo.com',
  'search.yahoo.',
  'ecosia.org',
  'brave.com',
  'baidu.com',
  'yandex.',
];

/**
 * Parses a raw User-Agent header into coarse non-identifying categories.
 * The raw UA string is discarded immediately and never persisted.
 */
export function parseCoarseUserAgent(rawUa = '') {
  const ua = String(rawUa || '').toLowerCase();

  let deviceCategory = 'other';
  if (/ipad|tablet|playbook|silk|(android(?!.*mobi))/i.test(ua)) {
    deviceCategory = 'tablet';
  } else if (/mobi|iphone|ipod|android|blackberry|opera mini|iemobile/i.test(ua)) {
    deviceCategory = 'mobile';
  } else if (ua.length > 0) {
    deviceCategory = 'desktop';
  }

  let browserCategory = 'other';
  if (ua.includes('edg/')) browserCategory = 'Edge';
  else if (ua.includes('opr/') || ua.includes('opera')) browserCategory = 'Opera';
  else if (ua.includes('firefox/')) browserCategory = 'Firefox';
  else if (ua.includes('chrome/') && !ua.includes('edg/')) browserCategory = 'Chrome';
  else if (ua.includes('safari/') && !ua.includes('chrome/')) browserCategory = 'Safari';

  let operatingSystemCategory = 'other';
  if (ua.includes('windows')) operatingSystemCategory = 'Windows';
  else if (ua.includes('android')) operatingSystemCategory = 'Android';
  else if (ua.includes('iphone') || ua.includes('ipad') || ua.includes('ios')) {
    operatingSystemCategory = 'iOS';
  } else if (ua.includes('mac os') || ua.includes('macintosh')) {
    operatingSystemCategory = 'macOS';
  } else if (ua.includes('linux')) {
    operatingSystemCategory = 'Linux';
  }

  return { deviceCategory, browserCategory, operatingSystemCategory };
}

/**
 * Strips query parameters, fragments, and paths from referrer URLs.
 * Stores only hostname (never full URLs containing potential PII/tokens).
 */
export function sanitizeReferrer(rawReferrer = '') {
  if (!rawReferrer || typeof rawReferrer !== 'string') return 'direct';
  const trimmed = rawReferrer.trim();
  if (!trimmed || trimmed === 'direct') return 'direct';

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return 'other';
    }
    return parsed.hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return 'direct';
  }
}

export function classifyTrafficSource(referrer = 'direct') {
  const ref = String(referrer || 'direct').toLowerCase();
  if (!ref || ref === 'direct') return 'Direct';
  if (SEARCH_ENGINE_HOSTS.some((host) => ref.includes(host))) return 'Search engines';
  if (ref === 'other' || ref === 'unknown') return 'Other / unknown';
  return 'External referrals';
}

/**
 * Normalizes public page path, removing query strings and fragments.
 * Rejects admin, login, and API routes.
 */
export function sanitizePagePath(rawPath) {
  if (!rawPath || typeof rawPath !== 'string') return null;
  const clean = rawPath.split('?')[0].split('#')[0].trim();
  if (!clean.startsWith('/')) return null;

  const lower = clean.toLowerCase();
  if (
    lower.startsWith('/admin') ||
    lower.startsWith('/api') ||
    lower === '/login' ||
    lower.includes('..')
  ) {
    return null;
  }

  const normalized = clean.length > 1 ? clean.replace(/\/+$/, '') : '/';
  return normalized.slice(0, 200);
}
