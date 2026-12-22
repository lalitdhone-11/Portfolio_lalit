import { useState, useEffect, useCallback } from 'react';
import {
  getAdminSiteSettings,
  updateAdminSiteSettings,
} from '../../services/adminSettingsApi';
import { usePublicSiteSettings } from '../../app/SiteSettingsContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Textarea } from '../../components/ui/Textarea';
import { Icon } from '../../components/ui/Icon';
import { Skeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { MediaUploadButton } from '../../components/ui/MediaUploadButton';
import { getSafeHref } from '../../utils/url';

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

function ImagePreview({ url, alt, className = 'w-14 h-14' }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [url]);

  if (!url) return null;
  if (failed) {
    return (
      <div className={`${className} rounded border border-outline-variant bg-surface-container-lowest flex items-center justify-center text-outline shrink-0`}>
        <Icon name="broken_image" size={18} />
      </div>
    );
  }
  return (
    <img
      src={url}
      alt={alt}
      onError={() => setFailed(true)}
      className={`${className} rounded border border-outline-variant object-cover bg-surface-container-lowest shrink-0`}
    />
  );
}

export function Settings() {
  useDocumentTitle('Global Settings — DevStudio CMS');
  const { refreshSettings } = usePublicSiteSettings();
  const [form, setForm] = useState(null);
  const [dirty, setDirty] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const updateForm = (updater) => {
    setDirty(true);
    setNotice('');
    setForm(updater);
  };

  const loadSettings = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const data = await getAdminSiteSettings({ signal });
      if (signal?.aborted) return;
      if (!data) {
        setForm(null);
        setError('Site settings record was not found. Please check that the database is seeded.');
        setLoading(false);
        return;
      }
      setForm({
        siteName: data.siteName || '',
        developerName: data.developerName || '',
        initials: data.initials || '',
        role: data.role || '',
        tagline: data.tagline || '',
        logoUrl: data.logoUrl || '',
        faviconUrl: data.faviconUrl || '',
        profileImageUrl: data.profileImageUrl || '',
        resumeUrl: data.resumeUrl || '',
        publicEmail: data.publicEmail || '',
        location: data.location || '',
        responseTime: data.responseTime || '',
        navItems: Array.isArray(data.navItems) ? data.navItems : [],
        socialLinks: Array.isArray(data.socialLinks) ? data.socialLinks : [],
        theme: {
          accentColor: data.theme?.accentColor || '#4D8EFF',
          mode: data.theme?.mode || 'dark',
        },
        footer: {
          copyright: data.footer?.copyright || '',
          note: data.footer?.note || '',
        },
        availability: {
          label: data.availability?.label || '',
          active: data.availability?.active ?? true,
        },
        seoDefaults: {
          metaTitle: data.seoDefaults?.metaTitle || '',
          metaDescription: data.seoDefaults?.metaDescription || '',
          ogImage: data.seoDefaults?.ogImage || '',
        },
      });
      setDirty(false);
      setLoading(false);
    } catch (err) {
      if (err.name === 'AbortError' || signal?.aborted) return;
      setError(err.message || 'Unable to load site settings.');
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadSettings(controller.signal);
    return () => controller.abort();
  }, [loadSettings]);

  const moveItem = (field, index, direction) => {
    const target = index + direction;
    updateForm((prev) => {
      const list = [...prev[field]];
      if (target < 0 || target >= list.length) return prev;
      const [moved] = list.splice(index, 1);
      list.splice(target, 0, moved);
      return { ...prev, [field]: list };
    });
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setNotice('');
    setError('');

    if (!HEX_COLOR_RE.test(form.theme.accentColor)) {
      setError('Theme accent color must be a valid 6-digit hex code (e.g., #4D8EFF).');
      setSaving(false);
      return;
    }

    try {
      await updateAdminSiteSettings(form);
      await refreshSettings();
      setDirty(false);
      setNotice('Global settings saved and synced with public navigation.');
    } catch (err) {
      const msg = err.errors?.[0] ? `${err.errors[0].path}: ${err.errors[0].message}` : err.message;
      setError(msg || 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6" aria-busy="true">
        <Skeleton className="h-12 w-72" />
        <Skeleton className="h-72 w-full rounded-md" />
      </div>
    );
  }

  if (!form) {
    return (
      <EmptyState
        icon="cloud_off"
        title="Unable to load site settings"
        description={error || 'Site settings data is unavailable right now.'}
        action={<Button variant="secondary" icon="refresh" onClick={() => loadSettings()}>Retry</Button>}
      />
    );
  }

  const pickerValue = HEX_COLOR_RE.test(form.theme?.accentColor || '')
    ? form.theme.accentColor
    : '#4D8EFF';

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-label-sm uppercase tracking-wider text-primary">Configuration</p>
          <div className="flex flex-wrap items-center gap-3 mt-1">
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
              Global Website Settings
            </h1>
            {dirty && <Badge tone="warning" dot>Unsaved changes</Badge>}
          </div>
          <p className="mt-1 text-body-sm text-on-surface-variant">
            Manage identity, brand assets, resume PDF, navigation, social links, footer, and SEO defaults.
          </p>
        </div>
        <Button type="submit" icon="save" disabled={saving}>
          {saving ? 'Saving...' : 'Save Settings'}
        </Button>
      </div>

      {notice && (
        <div role="status" className="rounded border border-success/30 bg-success/10 px-4 py-3 text-body-sm text-success flex items-center gap-2">
          <Icon name="check_circle" size={18} />
          <span>{notice}</span>
        </div>
      )}

      {error && (
        <div role="alert" className="rounded border border-error/40 bg-error-container/50 px-4 py-3 text-body-sm text-error flex items-center gap-2">
          <Icon name="error" size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Identity & Contact */}
      <Card variant="default" className="space-y-5">
        <h2 className="font-headline text-headline-sm text-on-surface">Identity & Contact</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Input id="s-site" label="Site name" value={form.siteName} onChange={(e) => updateForm((p) => ({ ...p, siteName: e.target.value }))} required />
          <Input id="s-dev" label="Developer name" value={form.developerName} onChange={(e) => updateForm((p) => ({ ...p, developerName: e.target.value }))} required />
          <Input id="s-init" label="Initials" value={form.initials} onChange={(e) => updateForm((p) => ({ ...p, initials: e.target.value }))} />
          <Input id="s-role" label="Role" value={form.role} onChange={(e) => updateForm((p) => ({ ...p, role: e.target.value }))} />
          <Input id="s-email" type="email" label="Public email" value={form.publicEmail} onChange={(e) => updateForm((p) => ({ ...p, publicEmail: e.target.value }))} required />
          <Input id="s-loc" label="Location" value={form.location} onChange={(e) => updateForm((p) => ({ ...p, location: e.target.value }))} />
          <Input id="s-resp" label="Response time" value={form.responseTime} onChange={(e) => updateForm((p) => ({ ...p, responseTime: e.target.value }))} />
          <div className="space-y-2">
            <Input id="s-avail" label="Availability label" value={form.availability.label} onChange={(e) => updateForm((p) => ({ ...p, availability: { ...p.availability, label: e.target.value } }))} />
            <label className="inline-flex items-center gap-2 text-body-sm text-on-surface-variant cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(form.availability.active)}
                onChange={(e) => updateForm((p) => ({ ...p, availability: { ...p.availability, active: e.target.checked } }))}
                className="rounded border-outline-variant"
              />
              <span>Show active availability badge</span>
            </label>
          </div>
        </div>
        <Input id="s-tag" label="Tagline" value={form.tagline} onChange={(e) => updateForm((p) => ({ ...p, tagline: e.target.value }))} />
      </Card>

      {/* Brand Assets & Resume */}
      <Card variant="default" className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-headline text-headline-sm text-on-surface">Brand Assets & Resume</h2>
          {dirty && <span className="font-mono text-[11px] text-warning">Remember to click Save Settings to persist changes.</span>}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <div className="flex items-end gap-3">
              <Input id="s-logo" label="Logo URL" className="flex-1" value={form.logoUrl} onChange={(e) => updateForm((p) => ({ ...p, logoUrl: e.target.value }))} />
              <ImagePreview url={form.logoUrl} alt="Logo preview" className="w-11 h-11" />
            </div>
            <MediaUploadButton label="Upload Logo" accept="image/jpeg,image/png,image/webp" onUploaded={(a) => updateForm((p) => ({ ...p, logoUrl: a.secureUrl }))} />
          </div>

          <div className="space-y-2">
            <div className="flex items-end gap-3">
              <Input id="s-fav" label="Favicon URL" className="flex-1" value={form.faviconUrl} onChange={(e) => updateForm((p) => ({ ...p, faviconUrl: e.target.value }))} />
              <ImagePreview url={form.faviconUrl} alt="Favicon preview" className="w-11 h-11" />
            </div>
            <MediaUploadButton label="Upload Favicon" accept="image/png,image/webp" onUploaded={(a) => updateForm((p) => ({ ...p, faviconUrl: a.secureUrl }))} />
          </div>

          <div className="space-y-2">
            <div className="flex items-end gap-3">
              <Input id="s-prof" label="Profile image URL" className="flex-1" value={form.profileImageUrl} onChange={(e) => updateForm((p) => ({ ...p, profileImageUrl: e.target.value }))} />
              <ImagePreview url={form.profileImageUrl} alt="Profile preview" className="w-14 h-14" />
            </div>
            <MediaUploadButton label="Upload Profile Image" accept="image/jpeg,image/png,image/webp" onUploaded={(a) => updateForm((p) => ({ ...p, profileImageUrl: a.secureUrl }))} />
          </div>

          <div className="space-y-2">
            <Input id="s-resume" label="Resume PDF URL" value={form.resumeUrl} onChange={(e) => updateForm((p) => ({ ...p, resumeUrl: e.target.value }))} />
            <div className="flex flex-wrap items-center gap-3">
              <MediaUploadButton label="Upload Resume PDF" accept="application/pdf" onUploaded={(a) => updateForm((p) => ({ ...p, resumeUrl: a.secureUrl }))} />
              {form.resumeUrl && (
                <a
                  href={getSafeHref(form.resumeUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-label text-label-md text-primary hover:underline"
                >
                  <span>Open Resume</span>
                  <Icon name="open_in_new" size={15} />
                </a>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* Navigation Items */}
      <Card variant="default" className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-headline text-headline-sm text-on-surface">Navigation Links</h2>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            icon="add"
            onClick={() => updateForm((p) => ({ ...p, navItems: [...p.navItems, { label: '', to: '/' }] }))}
          >
            Add Link
          </Button>
        </div>
        {form.navItems.length === 0 ? (
          <p className="text-body-sm text-on-surface-variant">No navigation links configured.</p>
        ) : (
          <div className="space-y-3">
            {form.navItems.map((item, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end rounded border border-outline-variant bg-surface-container-lowest p-3">
                <Input
                  id={`nav-label-${idx}`}
                  label="Label"
                  className="sm:col-span-5"
                  value={item.label}
                  onChange={(e) =>
                    updateForm((p) => {
                      const next = [...p.navItems];
                      next[idx] = { ...item, label: e.target.value };
                      return { ...p, navItems: next };
                    })
                  }
                  required
                />
                <Input
                  id={`nav-to-${idx}`}
                  label="Path / URL"
                  className="sm:col-span-5"
                  value={item.to}
                  onChange={(e) =>
                    updateForm((p) => {
                      const next = [...p.navItems];
                      next[idx] = { ...item, to: e.target.value };
                      return { ...p, navItems: next };
                    })
                  }
                  required
                />
                <div className="sm:col-span-2 flex items-center justify-end gap-1 pb-1.5">
                  <button type="button" onClick={() => moveItem('navItems', idx, -1)} disabled={idx === 0} aria-label="Move up" className="p-1.5 text-outline hover:text-on-surface disabled:opacity-30">
                    <Icon name="arrow_upward" size={16} />
                  </button>
                  <button type="button" onClick={() => moveItem('navItems', idx, 1)} disabled={idx === form.navItems.length - 1} aria-label="Move down" className="p-1.5 text-outline hover:text-on-surface disabled:opacity-30">
                    <Icon name="arrow_downward" size={16} />
                  </button>
                  <button type="button" onClick={() => updateForm((p) => ({ ...p, navItems: p.navItems.filter((_, i) => i !== idx) }))} aria-label="Remove nav link" className="p-1.5 text-outline hover:text-error">
                    <Icon name="delete" size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Social Links */}
      <Card variant="default" className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-headline text-headline-sm text-on-surface">Social Links</h2>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            icon="add"
            onClick={() => updateForm((p) => ({ ...p, socialLinks: [...p.socialLinks, { label: '', url: 'https://', icon: 'link' }] }))}
          >
            Add Social
          </Button>
        </div>
        {form.socialLinks.length === 0 ? (
          <p className="text-body-sm text-on-surface-variant">No social links configured.</p>
        ) : (
          <div className="space-y-3">
            {form.socialLinks.map((link, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end rounded border border-outline-variant bg-surface-container-lowest p-3">
                <Input
                  id={`soc-label-${idx}`}
                  label="Platform"
                  className="sm:col-span-3"
                  value={link.label}
                  onChange={(e) =>
                    updateForm((p) => {
                      const next = [...p.socialLinks];
                      next[idx] = { ...link, label: e.target.value };
                      return { ...p, socialLinks: next };
                    })
                  }
                  required
                />
                <Input
                  id={`soc-url-${idx}`}
                  label="URL"
                  className="sm:col-span-5"
                  value={link.url}
                  onChange={(e) =>
                    updateForm((p) => {
                      const next = [...p.socialLinks];
                      next[idx] = { ...link, url: e.target.value };
                      return { ...p, socialLinks: next };
                    })
                  }
                  required
                />
                <Input
                  id={`soc-icon-${idx}`}
                  label="Icon"
                  className="sm:col-span-2"
                  value={link.icon || ''}
                  onChange={(e) =>
                    updateForm((p) => {
                      const next = [...p.socialLinks];
                      next[idx] = { ...link, icon: e.target.value };
                      return { ...p, socialLinks: next };
                    })
                  }
                />
                <div className="sm:col-span-2 flex items-center justify-end gap-1 pb-1.5">
                  <button type="button" onClick={() => moveItem('socialLinks', idx, -1)} disabled={idx === 0} aria-label="Move up" className="p-1.5 text-outline hover:text-on-surface disabled:opacity-30">
                    <Icon name="arrow_upward" size={16} />
                  </button>
                  <button type="button" onClick={() => moveItem('socialLinks', idx, 1)} disabled={idx === form.socialLinks.length - 1} aria-label="Move down" className="p-1.5 text-outline hover:text-on-surface disabled:opacity-30">
                    <Icon name="arrow_downward" size={16} />
                  </button>
                  <button type="button" onClick={() => updateForm((p) => ({ ...p, socialLinks: p.socialLinks.filter((_, i) => i !== idx) }))} aria-label="Remove social link" className="p-1.5 text-outline hover:text-error">
                    <Icon name="delete" size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* SEO Defaults & Footer */}
      <Card variant="default" className="space-y-5">
        <h2 className="font-headline text-headline-sm text-on-surface">SEO Defaults & Footer</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Input id="s-mt" label="Default meta title" value={form.seoDefaults.metaTitle} onChange={(e) => updateForm((p) => ({ ...p, seoDefaults: { ...p.seoDefaults, metaTitle: e.target.value } }))} />
          <Input id="s-fc" label="Footer copyright" value={form.footer.copyright} onChange={(e) => updateForm((p) => ({ ...p, footer: { ...p.footer, copyright: e.target.value } }))} />
          <div className="flex items-end gap-3">
            <Input
              id="s-accent"
              label="Theme accent hex"
              className="flex-1"
              value={form.theme.accentColor}
              onChange={(e) => updateForm((p) => ({ ...p, theme: { ...p.theme, accentColor: e.target.value } }))}
            />
            <input
              type="color"
              aria-label="Pick theme accent color"
              value={pickerValue}
              onChange={(e) => updateForm((p) => ({ ...p, theme: { ...p.theme, accentColor: e.target.value.toUpperCase() } }))}
              className="w-11 h-11 rounded border border-outline-variant bg-surface-container-lowest cursor-pointer p-1"
            />
          </div>
          <Input id="s-og" label="Default OG image URL" value={form.seoDefaults.ogImage} onChange={(e) => updateForm((p) => ({ ...p, seoDefaults: { ...p.seoDefaults, ogImage: e.target.value } }))} />
        </div>
        <Textarea id="s-md" label="Default meta description" rows={3} value={form.seoDefaults.metaDescription} onChange={(e) => updateForm((p) => ({ ...p, seoDefaults: { ...p.seoDefaults, metaDescription: e.target.value } }))} />
      </Card>
    </form>
  );
}
