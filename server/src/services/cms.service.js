import { Page, SiteSettings } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { pageKeySchema } from '../validators/common.validator.js';
import { strictPageDraftSchema } from '../validators/sectionRegistry.js';

export function validatePageKey(rawPageKey) {
  const result = pageKeySchema.safeParse(rawPageKey);
  if (!result.success) {
    throw new ApiError(404, `Unknown page key: ${rawPageKey}`);
  }
  return result.data;
}

export async function listAdminPages() {
  const pages = await Page.find({})
    .select('pageKey slug draft.title publicationStatus publishedVersion publishedAt updatedAt')
    .sort({ pageKey: 1 })
    .lean();

  return pages.map((page) => ({
    pageKey: page.pageKey,
    slug: page.slug,
    title: page.draft?.title || page.pageKey,
    publicationStatus: page.publicationStatus,
    publishedVersion: page.publishedVersion || 0,
    publishedAt: page.publishedAt,
    updatedAt: page.updatedAt,
  }));
}

export async function getAdminPage(rawPageKey) {
  const pageKey = validatePageKey(rawPageKey);
  const page = await Page.findOne({ pageKey }).lean();
  if (!page) {
    throw new ApiError(404, `Page not found: ${pageKey}`);
  }
  return {
    pageKey: page.pageKey,
    slug: page.slug,
    publicationStatus: page.publicationStatus,
    publishedVersion: page.publishedVersion || 0,
    publishedAt: page.publishedAt,
    updatedAt: page.updatedAt,
    draft: page.draft,
    published: page.published,
  };
}

export async function savePageDraft(rawPageKey, draftInput) {
  const pageKey = validatePageKey(rawPageKey);
  const validatedDraft = strictPageDraftSchema.parse(draftInput);

  const orderedSections = [...validatedDraft.sections].sort((a, b) => a.order - b.order);
  const nextDraft = {
    title: validatedDraft.title,
    seo: validatedDraft.seo,
    sections: orderedSections,
    updatedAt: new Date(),
  };

  const existing = await Page.findOne({ pageKey }).select('published').lean();
  if (!existing) {
    throw new ApiError(404, `Page not found: ${pageKey}`);
  }

  const nextStatus = existing.published ? 'has_unpublished_changes' : 'draft';

  const updated = await Page.findOneAndUpdate(
    { pageKey },
    {
      $set: {
        draft: nextDraft,
        publicationStatus: nextStatus,
      },
    },
    { new: true, runValidators: true }
  ).lean();

  return {
    pageKey: updated.pageKey,
    slug: updated.slug,
    publicationStatus: updated.publicationStatus,
    publishedVersion: updated.publishedVersion || 0,
    publishedAt: updated.publishedAt,
    updatedAt: updated.updatedAt,
    draft: updated.draft,
    published: updated.published,
  };
}

export async function buildPagePreview(rawPageKey, optionalDraftOverride) {
  const pageKey = validatePageKey(rawPageKey);
  const page = await Page.findOne({ pageKey }).lean();
  if (!page) {
    throw new ApiError(404, `Page not found: ${pageKey}`);
  }

  const candidate = optionalDraftOverride ? optionalDraftOverride : page.draft;
  const validated = strictPageDraftSchema.parse(candidate);
  const visibleSections = [...validated.sections]
    .filter((s) => s.isVisible)
    .sort((a, b) => a.order - b.order);

  return {
    pageKey: page.pageKey,
    slug: page.slug,
    preview: true,
    title: validated.title,
    seo: validated.seo,
    sections: visibleSections,
    generatedAt: new Date().toISOString(),
  };
}

export async function publishPage(rawPageKey) {
  const pageKey = validatePageKey(rawPageKey);
  const page = await Page.findOne({ pageKey }).lean();
  if (!page) {
    throw new ApiError(404, `Page not found: ${pageKey}`);
  }

  // Validate full draft strictly before atomic publish
  const parsed = strictPageDraftSchema.safeParse(page.draft);
  if (!parsed.success) {
    const details = parsed.error.issues.map((issue) => ({
      path: issue.path.join('.'),
      message: issue.message,
    }));
    throw new ApiError(400, 'Cannot publish invalid draft content', details);
  }

  const now = new Date();
  const publishedSnapshot = {
    title: parsed.data.title,
    seo: parsed.data.seo,
    sections: [...parsed.data.sections].sort((a, b) => a.order - b.order),
    updatedAt: now,
  };

  // Single atomic document update prevents partially updated live content
  const updated = await Page.findOneAndUpdate(
    { pageKey },
    {
      $set: {
        published: publishedSnapshot,
        publicationStatus: 'published',
        publishedAt: now,
      },
      $inc: {
        publishedVersion: 1,
      },
    },
    { new: true, runValidators: true }
  ).lean();

  return {
    pageKey: updated.pageKey,
    slug: updated.slug,
    publicationStatus: updated.publicationStatus,
    publishedVersion: updated.publishedVersion,
    publishedAt: updated.publishedAt,
    published: updated.published,
  };
}

export async function getPublicPublishedPage(rawPageKey) {
  const pageKey = validatePageKey(rawPageKey);
  const page = await Page.findOne({ pageKey })
    .select('pageKey slug published publishedVersion publishedAt')
    .lean();

  if (!page || !page.published) {
    throw new ApiError(404, `Published page not found: ${pageKey}`);
  }

  const visibleSections = [...(page.published.sections || [])]
    .filter((section) => section.isVisible === true)
    .sort((a, b) => a.order - b.order);

  return {
    pageKey: page.pageKey,
    slug: page.slug,
    title: page.published.title,
    seo: page.published.seo,
    publishedVersion: page.publishedVersion || 1,
    publishedAt: page.publishedAt,
    sections: visibleSections,
  };
}

function serializePublicSiteSettings(doc) {
  return {
    siteName: doc.siteName,
    developerName: doc.developerName,
    initials: doc.initials || '',
    role: doc.role || '',
    tagline: doc.tagline || '',
    logoUrl: doc.logoUrl || '',
    faviconUrl: doc.faviconUrl || '',
    profileImageUrl: doc.profileImageUrl || '',
    resumeUrl: doc.resumeUrl || '',
    publicEmail: doc.publicEmail,
    location: doc.location || '',
    responseTime: doc.responseTime || '',
    navItems: Array.isArray(doc.navItems)
      ? doc.navItems.map((item) => ({ label: item.label, to: item.to }))
      : [],
    socialLinks: Array.isArray(doc.socialLinks)
      ? doc.socialLinks.map((link) => ({
          label: link.label,
          url: link.url,
          icon: link.icon || 'link',
        }))
      : [],
    theme: {
      accentColor: doc.theme?.accentColor || '#4D8EFF',
      mode: doc.theme?.mode || 'dark',
    },
    footer: {
      copyright: doc.footer?.copyright || '',
      note: doc.footer?.note || '',
    },
    availability: {
      label: doc.availability?.label || '',
      active: Boolean(doc.availability?.active),
    },
    seoDefaults: {
      metaTitle: doc.seoDefaults?.metaTitle || '',
      metaDescription: doc.seoDefaults?.metaDescription || '',
      ogImage: doc.seoDefaults?.ogImage || '',
    },
  };
}

export async function getPublicSiteSettings() {
  const settings = await SiteSettings.findOne({ key: 'default' }).lean();
  if (!settings) {
    throw new ApiError(404, 'Site settings not initialized');
  }
  return serializePublicSiteSettings(settings);
}

export async function getSiteSettings() {
  const settings = await SiteSettings.findOne({ key: 'default' })
    .select('-_id -__v -key')
    .lean();
  if (!settings) {
    throw new ApiError(404, 'Site settings not initialized');
  }
  return settings;
}

export async function updateSiteSettings(validatedPayload) {
  const safeUpdate = {
    siteName: validatedPayload.siteName,
    developerName: validatedPayload.developerName,
    initials: validatedPayload.initials,
    role: validatedPayload.role,
    tagline: validatedPayload.tagline,
    logoUrl: validatedPayload.logoUrl,
    faviconUrl: validatedPayload.faviconUrl,
    profileImageUrl: validatedPayload.profileImageUrl,
    resumeUrl: validatedPayload.resumeUrl,
    publicEmail: validatedPayload.publicEmail,
    location: validatedPayload.location,
    responseTime: validatedPayload.responseTime,
    navItems: validatedPayload.navItems,
    socialLinks: validatedPayload.socialLinks,
    theme: validatedPayload.theme,
    footer: validatedPayload.footer,
    availability: validatedPayload.availability,
    seoDefaults: validatedPayload.seoDefaults,
  };

  const updated = await SiteSettings.findOneAndUpdate(
    { key: 'default' },
    { $set: safeUpdate },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  )
    .select('-_id -__v -key')
    .lean();

  return updated;
}
