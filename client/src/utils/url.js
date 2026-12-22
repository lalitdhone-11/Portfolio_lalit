/**
 * Allow only safe URL protocols for CMS-editable links.
 */
export function isSafeUrl(url) {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/') || trimmed.startsWith('#')) return true;
  try {
    const parsed = new URL(trimmed);
    return ['https:', 'http:', 'mailto:'].includes(parsed.protocol);
  } catch {
    return false;
  }
}

export function getSafeHref(url, fallback = '#') {
  return isSafeUrl(url) ? url.trim() : fallback;
}
