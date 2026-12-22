import { useState, useEffect, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  getAdminPage,
  savePageDraft,
  previewPage,
  publishPage,
} from '../../services/adminPagesApi';
import {
  SECTION_TYPE_OPTIONS,
  createDefaultContentForType,
} from '../../data/sectionDefaults';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Textarea } from '../../components/ui/Textarea';
import { Icon } from '../../components/ui/Icon';
import { Modal } from '../../components/ui/Modal';
import { Skeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { MediaUploadButton } from '../../components/ui/MediaUploadButton';
import { HeroSection } from '../../components/sections/HeroSection';
import { AboutPreviewSection } from '../../components/sections/AboutPreviewSection';
import { ContactCtaSection } from '../../components/sections/ContactCtaSection';
import { PageHeaderSection } from '../../components/sections/PageHeaderSection';
import { cn } from '../../utils/cn';

const statusBadgeMap = {
  published: { label: 'Published', tone: 'success' },
  has_unpublished_changes: { label: 'Unpublished Changes', tone: 'warning' },
  draft: { label: 'Draft', tone: 'neutral' },
};

export function PageEditor() {
  const { pageKey } = useParams();
  const [pageMeta, setPageMeta] = useState(null);
  const [title, setTitle] = useState('');
  const [seo, setSeo] = useState({ metaTitle: '', metaDescription: '', ogImage: '' });
  const [sections, setSections] = useState([]);
  const [selectedKey, setSelectedKey] = useState('');
  const [dirty, setDirty] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [previewing, setPreviewing] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState({ tone: '', text: '' });

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newSectionType, setNewSectionType] = useState('textBlock');
  const [newSectionLabel, setNewSectionLabel] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [publishConfirmOpen, setPublishConfirmOpen] = useState(false);
  const [previewData, setPreviewData] = useState(null);

  useDocumentTitle(pageMeta ? `Edit: ${title || pageMeta.pageKey} — DevStudio CMS` : 'Page Editor');

  const applyPageData = useCallback((page) => {
    setPageMeta({
      pageKey: page.pageKey,
      slug: page.slug,
      publicationStatus: page.publicationStatus,
      publishedVersion: page.publishedVersion,
      publishedAt: page.publishedAt,
      updatedAt: page.updatedAt,
    });
    const draft = page.draft || { title: page.pageKey, seo: {}, sections: [] };
    setTitle(draft.title || '');
    setSeo({
      metaTitle: draft.seo?.metaTitle || '',
      metaDescription: draft.seo?.metaDescription || '',
      ogImage: draft.seo?.ogImage || '',
    });
    const sorted = [...(draft.sections || [])].sort((a, b) => a.order - b.order);
    setSections(sorted);
    setSelectedKey((prev) =>
      sorted.some((s) => s.sectionKey === prev) ? prev : sorted[0]?.sectionKey || ''
    );
    setDirty(false);
  }, []);

  const loadPage = useCallback(
    async (signal) => {
      setLoading(true);
      setError('');
      try {
        const page = await getAdminPage(pageKey, { signal });
        if (!page) {
          setError('Page not found.');
        } else {
          applyPageData(page);
        }
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Unable to load page.');
      } finally {
        setLoading(false);
      }
    },
    [pageKey, applyPageData]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadPage(controller.signal);
    return () => controller.abort();
  }, [loadPage]);

  // Warn before closing tab with unsaved changes
  useEffect(() => {
    const handler = (event) => {
      if (!dirty) return;
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);

  const buildDraftPayload = () => ({
    title: title.trim() || pageMeta?.pageKey || 'Page',
    seo: {
      metaTitle: seo.metaTitle || '',
      metaDescription: seo.metaDescription || '',
      ogImage: seo.ogImage || '',
    },
    sections: sections.map((s, idx) => ({
      sectionKey: s.sectionKey,
      sectionType: s.sectionType,
      label: s.label,
      order: idx + 1,
      isVisible: Boolean(s.isVisible),
      content: s.content || {},
    })),
  });

  const handleSaveDraft = async () => {
    setSaving(true);
    setNotice({ tone: '', text: '' });
    try {
      const updated = await savePageDraft(pageKey, buildDraftPayload());
      applyPageData(updated);
      setNotice({ tone: 'success', text: 'Draft saved cleanly. Live published content is unchanged.' });
    } catch (err) {
      const detail = err.errors?.[0] ? `${err.errors[0].path}: ${err.errors[0].message}` : err.message;
      setNotice({ tone: 'error', text: detail || 'Failed to save draft.' });
    } finally {
      setSaving(false);
    }
  };

  const handlePreview = async () => {
    setPreviewing(true);
    setNotice({ tone: '', text: '' });
    try {
      const data = await previewPage(pageKey, buildDraftPayload());
      setPreviewData(data);
    } catch (err) {
      const detail = err.errors?.[0] ? `${err.errors[0].path}: ${err.errors[0].message}` : err.message;
      setNotice({ tone: 'error', text: detail || 'Preview validation failed.' });
    } finally {
      setPreviewing(false);
    }
  };

  const handleConfirmPublish = async () => {
    setPublishing(true);
    setPublishConfirmOpen(false);
    setNotice({ tone: '', text: '' });
    try {
      // Save latest unsaved edits to draft first so published matches what admin sees
      if (dirty) {
        await savePageDraft(pageKey, buildDraftPayload());
      }
      const published = await publishPage(pageKey);
      const refreshed = await getAdminPage(pageKey);
      applyPageData(refreshed);
      setNotice({
        tone: 'success',
        text: `Published version v${published.publishedVersion} is now live.`,
      });
    } catch (err) {
      const detail = err.errors?.[0] ? `${err.errors[0].path}: ${err.errors[0].message}` : err.message;
      setNotice({ tone: 'error', text: detail || 'Failed to publish page.' });
    } finally {
      setPublishing(false);
    }
  };

  const activeSection = sections.find((s) => s.sectionKey === selectedKey) || sections[0];

  const updateActiveContent = (field, value) => {
    setDirty(true);
    setSections((prev) =>
      prev.map((s) =>
        s.sectionKey === activeSection.sectionKey
          ? { ...s, content: { ...s.content, [field]: value } }
          : s
      )
    );
  };

  const updateActiveCta = (ctaField, prop, value) => {
    setDirty(true);
    setSections((prev) =>
      prev.map((s) => {
        if (s.sectionKey !== activeSection.sectionKey) return s;
        const current = s.content[ctaField] || { label: '', url: '' };
        return {
          ...s,
          content: { ...s.content, [ctaField]: { ...current, [prop]: value } },
        };
      })
    );
  };

  const updateActiveMeta = (field, value) => {
    setDirty(true);
    setSections((prev) =>
      prev.map((s) =>
        s.sectionKey === activeSection.sectionKey ? { ...s, [field]: value } : s
      )
    );
  };

  const toggleVisibility = (sectionKey) => {
    setDirty(true);
    setSections((prev) =>
      prev.map((s) => (s.sectionKey === sectionKey ? { ...s, isVisible: !s.isVisible } : s))
    );
  };

  const moveSection = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= sections.length) return;
    setDirty(true);
    const copy = [...sections];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    setSections(copy.map((s, idx) => ({ ...s, order: idx + 1 })));
  };

  const handleAddSection = (event) => {
    event.preventDefault();
    const label =
      newSectionLabel.trim() ||
      SECTION_TYPE_OPTIONS.find((o) => o.type === newSectionType)?.label ||
      newSectionType;
    const keySlug = `${pageKey}-${newSectionType.toLowerCase()}-${Date.now().toString(36)}`;
    const newSec = {
      sectionKey: keySlug,
      sectionType: newSectionType,
      label,
      order: sections.length + 1,
      isVisible: true,
      content: createDefaultContentForType(newSectionType),
    };
    setSections((prev) => [...prev, newSec]);
    setSelectedKey(keySlug);
    setDirty(true);
    setNewSectionLabel('');
    setAddModalOpen(false);
  };

  const handleDeleteSection = () => {
    if (!deleteTarget) return;
    setSections((prev) =>
      prev
        .filter((s) => s.sectionKey !== deleteTarget.sectionKey)
        .map((s, idx) => ({ ...s, order: idx + 1 }))
    );
    setDirty(true);
    setDeleteTarget(null);
  };

  if (loading) {
    return (
      <div className="space-y-6" aria-busy="true">
        <Skeleton className="h-12 w-72" />
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <Skeleton className="h-96 xl:col-span-4 rounded-md" />
          <Skeleton className="h-96 xl:col-span-8 rounded-md" />
        </div>
      </div>
    );
  }

  if (error || !pageMeta) {
    return (
      <EmptyState
        icon="cloud_off"
        title="Unable to load page editor"
        description={error || 'Unknown page key.'}
        action={
          <Link to="/admin/pages" className="text-primary hover:underline font-label text-label-lg">
            Back to Pages
          </Link>
        }
      />
    );
  }

  const badgeMeta = statusBadgeMap[pageMeta.publicationStatus] || statusBadgeMap.draft;

  return (
    <div className="space-y-6">
      {/* Header action bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-outline-variant">
        <div className="space-y-1">
          <Link
            to="/admin/pages"
            className="inline-flex items-center gap-1 font-label text-label-md text-on-surface-variant hover:text-primary"
          >
            <Icon name="arrow_back" size={16} />
            <span>Back to Pages</span>
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-md text-on-surface">
              {title || pageMeta.pageKey}
            </h1>
            <Badge tone={badgeMeta.tone} dot>
              {badgeMeta.label}
            </Badge>
            <span className="font-mono text-label-sm text-outline">
              v{pageMeta.publishedVersion} • {pageMeta.slug}
            </span>
            {dirty && <Badge tone="warning">Unsaved edits</Badge>}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="secondary" icon="visibility" disabled={previewing} onClick={handlePreview}>
            {previewing ? 'Validating...' : 'Preview Draft'}
          </Button>
          <Button variant="outline" icon="save" disabled={saving} onClick={handleSaveDraft}>
            {saving ? 'Saving...' : 'Save Draft'}
          </Button>
          <Button
            variant="primary"
            icon="publish"
            disabled={publishing}
            onClick={() => setPublishConfirmOpen(true)}
          >
            {publishing ? 'Publishing...' : 'Publish Changes'}
          </Button>
        </div>
      </div>

      {notice.text && (
        <div
          role={notice.tone === 'error' ? 'alert' : 'status'}
          className={cn(
            'rounded border px-4 py-3 text-body-sm flex items-center gap-2',
            notice.tone === 'error'
              ? 'border-error/40 bg-error-container/50 text-error'
              : 'border-success/30 bg-success/10 text-success'
          )}
        >
          <Icon name={notice.tone === 'error' ? 'error' : 'check_circle'} size={18} />
          <span>{notice.text}</span>
        </div>
      )}

      {/* Split-pane editor */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-4 space-y-5">
          <Card variant="default" padding="p-4" className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-title text-title-md text-on-surface">
                Sections ({sections.length})
              </h2>
              <Button variant="secondary" size="sm" icon="add" onClick={() => setAddModalOpen(true)}>
                Add
              </Button>
            </div>

            {sections.length === 0 ? (
              <p className="text-body-sm text-on-surface-variant py-4 text-center">
                No sections yet. Click Add to insert a structured block.
              </p>
            ) : (
              <div className="space-y-2">
                {sections.map((section, idx) => (
                  <div
                    key={section.sectionKey}
                    className={cn(
                      'rounded border p-3 transition-colors duration-state-change',
                      section.sectionKey === activeSection?.sectionKey
                        ? 'border-primary bg-secondary-container/25'
                        : 'border-outline-variant bg-surface-container-lowest hover:border-outline'
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedKey(section.sectionKey)}
                        className="text-left flex-1 min-w-0"
                      >
                        <p className="font-label text-label-lg text-on-surface truncate">
                          {section.label}
                        </p>
                        <p className="font-mono text-[11px] text-outline mt-0.5">
                          {section.sectionType} • #{idx + 1}
                        </p>
                      </button>

                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => moveSection(idx, -1)}
                          disabled={idx === 0}
                          aria-label="Move section up"
                          className="p-1 rounded text-on-surface-variant hover:text-on-surface disabled:opacity-30"
                        >
                          <Icon name="arrow_upward" size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveSection(idx, 1)}
                          disabled={idx === sections.length - 1}
                          aria-label="Move section down"
                          className="p-1 rounded text-on-surface-variant hover:text-on-surface disabled:opacity-30"
                        >
                          <Icon name="arrow_downward" size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleVisibility(section.sectionKey)}
                          aria-label={section.isVisible ? 'Hide section' : 'Show section'}
                          className={cn('p-1 rounded', section.isVisible ? 'text-success' : 'text-outline')}
                        >
                          <Icon name={section.isVisible ? 'visibility' : 'visibility_off'} size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(section)}
                          aria-label="Delete section"
                          className="p-1 rounded text-outline hover:text-error"
                        >
                          <Icon name="delete" size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card variant="default" padding="p-4" className="space-y-4">
            <h2 className="font-title text-title-md text-on-surface">Page & SEO Metadata</h2>
            <Input
              id="page-title"
              label="Page title"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setDirty(true);
              }}
            />
            <Input
              id="seo-title"
              label="Meta title"
              value={seo.metaTitle}
              onChange={(e) => {
                setSeo((prev) => ({ ...prev, metaTitle: e.target.value }));
                setDirty(true);
              }}
            />
            <Textarea
              id="seo-desc"
              label="Meta description"
              rows={3}
              value={seo.metaDescription}
              onChange={(e) => {
                setSeo((prev) => ({ ...prev, metaDescription: e.target.value }));
                setDirty(true);
              }}
            />
            <div className="space-y-2">
              <Input
                id="seo-og"
                label="Open Graph image URL"
                value={seo.ogImage}
                onChange={(e) => {
                  setSeo((prev) => ({ ...prev, ogImage: e.target.value }));
                  setDirty(true);
                }}
              />
              <MediaUploadButton
                label="Upload OG Image"
                accept="image/jpeg,image/png,image/webp"
                onUploaded={(asset) => {
                  setSeo((prev) => ({ ...prev, ogImage: asset.secureUrl }));
                  setDirty(true);
                }}
              />
            </div>
          </Card>
        </div>

        {/* Active section form */}
        <div className="xl:col-span-8 space-y-5">
          {!activeSection ? (
            <EmptyState
              icon="layers"
              title="Select or add a section"
              description="Choose a section from the left pane to edit its structured content."
            />
          ) : (
            <Card variant="elevated" className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-outline-variant">
                <div>
                  <h2 className="font-headline text-headline-sm text-on-surface">
                    {activeSection.label}
                  </h2>
                  <p className="font-mono text-label-sm text-outline">
                    Type: {activeSection.sectionType} • Key: {activeSection.sectionKey}
                  </p>
                </div>
                <Badge tone={activeSection.isVisible ? 'success' : 'neutral'} dot>
                  {activeSection.isVisible ? 'Visible' : 'Hidden'}
                </Badge>
              </div>

              <Input
                id="sec-label"
                label="Section label (Admin display name)"
                value={activeSection.label || ''}
                onChange={(e) => updateActiveMeta('label', e.target.value)}
              />

              <div className="grid grid-cols-1 gap-4">
                {'eyebrow' in activeSection.content && (
                  <Input
                    id="sec-eyebrow"
                    label="Eyebrow"
                    value={activeSection.content.eyebrow || ''}
                    onChange={(e) => updateActiveContent('eyebrow', e.target.value)}
                  />
                )}
                {'heading' in activeSection.content && (
                  <Input
                    id="sec-heading"
                    label="Heading"
                    value={activeSection.content.heading || ''}
                    onChange={(e) => updateActiveContent('heading', e.target.value)}
                  />
                )}
                {'subheading' in activeSection.content && (
                  <Textarea
                    id="sec-subheading"
                    label="Subheading"
                    rows={3}
                    value={activeSection.content.subheading || ''}
                    onChange={(e) => updateActiveContent('subheading', e.target.value)}
                  />
                )}
                {'body' in activeSection.content && (
                  <Textarea
                    id="sec-body"
                    label="Body text"
                    rows={4}
                    value={activeSection.content.body || ''}
                    onChange={(e) => updateActiveContent('body', e.target.value)}
                  />
                )}
                {'bio' in activeSection.content && (
                  <Textarea
                    id="sec-bio"
                    label="Biography"
                    rows={4}
                    value={activeSection.content.bio || ''}
                    onChange={(e) => updateActiveContent('bio', e.target.value)}
                  />
                )}
                {'profileImage' in activeSection.content && (
                  <div className="space-y-2">
                    <Input
                      id="sec-img"
                      label="Image URL"
                      value={activeSection.content.profileImage || ''}
                      onChange={(e) => updateActiveContent('profileImage', e.target.value)}
                    />
                    <MediaUploadButton
                      label="Upload Image"
                      accept="image/jpeg,image/png,image/webp"
                      onUploaded={(asset) => updateActiveContent('profileImage', asset.secureUrl)}
                    />
                  </div>
                )}
                {'primaryCta' in activeSection.content && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      id="sec-pcta-lbl"
                      label="Primary CTA label"
                      value={activeSection.content.primaryCta?.label || ''}
                      onChange={(e) => updateActiveCta('primaryCta', 'label', e.target.value)}
                    />
                    <Input
                      id="sec-pcta-url"
                      label="Primary CTA URL"
                      value={activeSection.content.primaryCta?.url || ''}
                      onChange={(e) => updateActiveCta('primaryCta', 'url', e.target.value)}
                    />
                  </div>
                )}
                {'secondaryCta' in activeSection.content && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      id="sec-scta-lbl"
                      label="Secondary CTA label"
                      value={activeSection.content.secondaryCta?.label || ''}
                      onChange={(e) => updateActiveCta('secondaryCta', 'label', e.target.value)}
                    />
                    <Input
                      id="sec-scta-url"
                      label="Secondary CTA URL"
                      value={activeSection.content.secondaryCta?.url || ''}
                      onChange={(e) => updateActiveCta('secondaryCta', 'url', e.target.value)}
                    />
                  </div>
                )}
                {'ctaLabel' in activeSection.content && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      id="sec-cta-label"
                      label="CTA label"
                      value={activeSection.content.ctaLabel || ''}
                      onChange={(e) => updateActiveContent('ctaLabel', e.target.value)}
                    />
                    <Input
                      id="sec-cta-url"
                      label="CTA URL"
                      value={activeSection.content.ctaUrl || ''}
                      onChange={(e) => updateActiveContent('ctaUrl', e.target.value)}
                    />
                  </div>
                )}
                {'limit' in activeSection.content && (
                  <Input
                    id="sec-limit"
                    type="number"
                    min={1}
                    max={12}
                    label="Projects limit"
                    value={activeSection.content.limit ?? 3}
                    onChange={(e) => updateActiveContent('limit', Number(e.target.value) || 3)}
                  />
                )}
                {'leftHeading' in activeSection.content && (
                  <div className="space-y-4">
                    <Input
                      id="sec-left-h"
                      label="Left heading"
                      value={activeSection.content.leftHeading || ''}
                      onChange={(e) => updateActiveContent('leftHeading', e.target.value)}
                    />
                    <Textarea
                      id="sec-left-b"
                      label="Left body"
                      rows={3}
                      value={activeSection.content.leftBody || ''}
                      onChange={(e) => updateActiveContent('leftBody', e.target.value)}
                    />
                    <Input
                      id="sec-right-h"
                      label="Right heading"
                      value={activeSection.content.rightHeading || ''}
                      onChange={(e) => updateActiveContent('rightHeading', e.target.value)}
                    />
                    <Textarea
                      id="sec-right-items"
                      label="Right items (one per line)"
                      rows={4}
                      value={(activeSection.content.rightItems || []).join('\n')}
                      onChange={(e) =>
                        updateActiveContent(
                          'rightItems',
                          e.target.value
                            .split('\n')
                            .map((v) => v.trim())
                            .filter(Boolean)
                        )
                      }
                    />
                  </div>
                )}
                {'items' in activeSection.content && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-label text-label-lg text-on-surface">
                        Structured Items ({(activeSection.content.items || []).length})
                      </span>
                      <Button
                        variant="secondary"
                        size="sm"
                        icon="add"
                        onClick={() => {
                          const newItem =
                            activeSection.sectionType === 'timeline'
                              ? { period: '2026', title: 'New Entry', organization: '', description: '' }
                              : { title: 'New Entry', subtitle: '', description: '' };
                          updateActiveContent('items', [...(activeSection.content.items || []), newItem]);
                        }}
                      >
                        Add Item
                      </Button>
                    </div>
                    {(activeSection.content.items || []).map((item, idx) => (
                      <div
                        key={idx}
                        className="rounded border border-outline-variant bg-surface-container-lowest p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[11px] text-outline">Item #{idx + 1}</span>
                          <button
                            type="button"
                            onClick={() =>
                              updateActiveContent(
                                'items',
                                activeSection.content.items.filter((_, i) => i !== idx)
                              )
                            }
                            className="text-outline hover:text-error"
                            aria-label="Remove item"
                          >
                            <Icon name="close" size={16} />
                          </button>
                        </div>
                        <Input
                          id={`item-title-${idx}`}
                          label="Title"
                          value={item.title || ''}
                          onChange={(e) => {
                            const next = [...activeSection.content.items];
                            next[idx] = { ...item, title: e.target.value };
                            updateActiveContent('items', next);
                          }}
                        />
                        {activeSection.sectionType === 'timeline' ? (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <Input
                              id={`item-period-${idx}`}
                              label="Period"
                              value={item.period || ''}
                              onChange={(e) => {
                                const next = [...activeSection.content.items];
                                next[idx] = { ...item, period: e.target.value };
                                updateActiveContent('items', next);
                              }}
                            />
                            <Input
                              id={`item-org-${idx}`}
                              label="Organization"
                              value={item.organization || ''}
                              onChange={(e) => {
                                const next = [...activeSection.content.items];
                                next[idx] = { ...item, organization: e.target.value };
                                updateActiveContent('items', next);
                              }}
                            />
                          </div>
                        ) : (
                          <Input
                            id={`item-sub-${idx}`}
                            label="Subtitle"
                            value={item.subtitle || ''}
                            onChange={(e) => {
                              const next = [...activeSection.content.items];
                              next[idx] = { ...item, subtitle: e.target.value };
                              updateActiveContent('items', next);
                            }}
                          />
                        )}
                        <Textarea
                          id={`item-desc-${idx}`}
                          label="Description"
                          rows={2}
                          value={item.description || ''}
                          onChange={(e) => {
                            const next = [...activeSection.content.items];
                            next[idx] = { ...item, description: e.target.value };
                            updateActiveContent('items', next);
                          }}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* Add Section Modal */}
      <Modal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add Section"
        description="Choose from registered, schema-validated CMS section types."
        footer={
          <>
            <Button variant="ghost" onClick={() => setAddModalOpen(false)}>Cancel</Button>
            <Button type="submit" form="add-section-form">Add Section</Button>
          </>
        }
      >
        <form id="add-section-form" onSubmit={handleAddSection} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="new-sec-type" className="block font-label text-label-lg text-on-surface">
              Section type
            </label>
            <select
              id="new-sec-type"
              value={newSectionType}
              onChange={(e) => setNewSectionType(e.target.value)}
              className="w-full rounded bg-surface-container-lowest border border-outline-variant px-3.5 py-2.5 text-body-md text-on-surface"
            >
              {SECTION_TYPE_OPTIONS.map((opt) => (
                <option key={opt.type} value={opt.type}>
                  {opt.label} ({opt.type})
                </option>
              ))}
            </select>
          </div>
          <Input
            id="new-sec-label"
            label="Admin label (optional)"
            placeholder="e.g., Engineering Highlights"
            value={newSectionLabel}
            onChange={(e) => setNewSectionLabel(e.target.value)}
          />
        </form>
      </Modal>

      {/* Delete Section Confirm */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Remove Section?"
        description={`Remove "${deleteTarget?.label}" from the draft? Published content stays intact until you publish.`}
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="danger" onClick={handleDeleteSection}>Remove</Button>
          </>
        }
      >
        <p className="text-body-sm text-on-surface-variant">
          Click <strong>Save Draft</strong> afterward to persist this removal.
        </p>
      </Modal>

      {/* Publish Confirm */}
      <Modal
        open={publishConfirmOpen}
        onClose={() => setPublishConfirmOpen(false)}
        title="Publish Page Changes?"
        description="This will atomically update live content on the public website and increment the published version."
        footer={
          <>
            <Button variant="ghost" onClick={() => setPublishConfirmOpen(false)}>Cancel</Button>
            <Button variant="primary" icon="publish" onClick={handleConfirmPublish}>
              Confirm Publish
            </Button>
          </>
        }
      >
        <p className="text-body-sm text-on-surface-variant">
          Hidden sections remain excluded from public visitors.
        </p>
      </Modal>

      {/* Authenticated Preview Modal */}
      <Modal
        open={Boolean(previewData)}
        onClose={() => setPreviewData(null)}
        title={`Draft Preview: ${previewData?.title || pageMeta.pageKey}`}
        description="Authenticated server-validated draft preview. Public content has not been modified."
        size="xl"
        footer={<Button variant="secondary" onClick={() => setPreviewData(null)}>Close Preview</Button>}
      >
        <div className="space-y-6 bg-background rounded border border-outline-variant p-4">
          {previewData?.sections?.length === 0 ? (
            <p className="text-body-sm text-on-surface-variant text-center py-8">
              No visible sections in this draft.
            </p>
          ) : (
            previewData?.sections?.map((sec) => {
              if (sec.sectionType === 'hero') return <HeroSection key={sec.sectionKey} content={sec.content} />;
              if (sec.sectionType === 'aboutPreview') return <AboutPreviewSection key={sec.sectionKey} content={sec.content} />;
              if (sec.sectionType === 'contactCta') return <ContactCtaSection key={sec.sectionKey} content={sec.content} />;
              if (sec.sectionType === 'pageHeader') {
                return (
                  <PageHeaderSection
                    key={sec.sectionKey}
                    eyebrow={sec.content.eyebrow}
                    heading={sec.content.heading}
                    subheading={sec.content.subheading}
                  />
                );
              }
              return (
                <Card key={sec.sectionKey} variant="default" className="space-y-2">
                  <Badge tone="primary">{sec.sectionType}</Badge>
                  {sec.content?.heading && (
                    <h3 className="font-headline text-headline-sm text-on-surface">{sec.content.heading}</h3>
                  )}
                  {(sec.content?.subheading || sec.content?.body || sec.content?.bio) && (
                    <p className="text-body-sm text-on-surface-variant">
                      {sec.content.subheading || sec.content.body || sec.content.bio}
                    </p>
                  )}
                </Card>
              );
            })
          )}
        </div>
      </Modal>
    </div>
  );
}
