import { useEffect } from 'react';

function setMetaTag(selector, attrName, attrValue, content) {
  let tag = document.querySelector(selector);
  if (!content) {
    if (tag) tag.remove();
    return;
  }
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

/**
 * Updates dynamic document SEO, Open Graph, Twitter Card, robots, and canonical tags.
 * Does not invent missing SEO values.
 */
export function useSeo({
  title,
  description,
  ogTitle,
  ogDescription,
  ogImage,
  canonicalUrl,
  robots = 'index, follow',
} = {}) {
  useEffect(() => {
    if (title) {
      document.title = title;
    }

    const resolvedTitle = ogTitle || title || '';
    const resolvedDesc = ogDescription || description || '';

    setMetaTag('meta[name="description"]', 'name', 'description', description || '');
    setMetaTag('meta[name="robots"]', 'name', 'robots', robots || '');

    setMetaTag('meta[property="og:title"]', 'property', 'og:title', resolvedTitle);
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', resolvedDesc);
    setMetaTag('meta[property="og:image"]', 'property', 'og:image', ogImage || '');

    setMetaTag(
      'meta[name="twitter:card"]',
      'name',
      'twitter:card',
      ogImage ? 'summary_large_image' : 'summary'
    );
    setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', resolvedTitle);
    setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', resolvedDesc);
    setMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', ogImage || '');

    let canonical = document.querySelector('link[rel="canonical"]');
    if (canonicalUrl) {
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.setAttribute('rel', 'canonical');
        document.head.appendChild(canonical);
      }
      canonical.setAttribute('href', canonicalUrl);
    } else if (canonical) {
      canonical.remove();
    }
  }, [title, description, ogTitle, ogDescription, ogImage, canonicalUrl, robots]);
}
