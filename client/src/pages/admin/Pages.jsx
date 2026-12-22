import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { listAdminPages } from '../../services/adminPagesApi';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Icon } from '../../components/ui/Icon';
import { Skeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { Button } from '../../components/ui/Button';

const statusMeta = {
  published: { label: 'Published', tone: 'success' },
  has_unpublished_changes: { label: 'Unpublished Changes', tone: 'warning' },
  draft: { label: 'Draft', tone: 'neutral' },
};

export function Pages() {
  useDocumentTitle('Pages Management — DevStudio CMS');
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadPages = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const data = await listAdminPages({ signal });
      setPages(data);
    } catch (err) {
      if (err.name === 'AbortError') return;
      setError(err.message || 'Unable to load pages.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadPages(controller.signal);
    return () => controller.abort();
  }, [loadPages]);

  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono text-label-sm uppercase tracking-wider text-primary">Content CMS</p>
        <h1 className="mt-1 font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
          Pages Management
        </h1>
        <p className="mt-1 text-body-sm text-on-surface-variant">
          Edit text, reorder or toggle sections, preview drafts, and publish changes without redeploying.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5" aria-busy="true">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-44 w-full rounded-md" />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          icon="cloud_off"
          title="Unable to load CMS pages"
          description={error}
          action={
            <Button variant="secondary" icon="refresh" onClick={() => loadPages()}>
              Retry
            </Button>
          }
        />
      ) : pages.length === 0 ? (
        <EmptyState
          icon="layers"
          title="No CMS pages found"
          description="Run the database seed script to initialize the five public pages."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {pages.map((page) => {
            const meta = statusMeta[page.publicationStatus] || statusMeta.draft;
            return (
              <Card
                key={page.pageKey}
                variant="interactive"
                className="flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="font-headline text-headline-sm text-on-surface">
                        {page.title}
                      </h2>
                      <p className="mt-0.5 font-mono text-label-sm text-primary">{page.slug}</p>
                    </div>
                    <Badge tone={meta.tone} dot>
                      {meta.label}
                    </Badge>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-body-sm text-on-surface-variant pt-1">
                    <span className="font-mono text-label-sm text-outline tabular-nums">
                      Version v{page.publishedVersion}
                    </span>
                  </div>

                  <p className="font-mono text-[11px] text-outline">
                    Updated {new Date(page.updatedAt).toLocaleString()}
                  </p>
                </div>

                <div className="pt-4 border-t border-outline-variant/60 flex items-center justify-between gap-3">
                  <Link
                    to={`/admin/pages/${page.pageKey}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-primary-container text-on-primary-container font-label text-label-md font-medium hover:bg-primary transition-colors"
                  >
                    <Icon name="edit" size={16} />
                    <span>Edit Page</span>
                  </Link>
                  <a
                    href={page.slug}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-label text-label-md text-on-surface-variant hover:text-primary transition-colors"
                  >
                    <span>Live</span>
                    <Icon name="open_in_new" size={15} />
                  </a>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
