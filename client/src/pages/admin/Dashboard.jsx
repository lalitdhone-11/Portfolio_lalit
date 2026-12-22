import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { listAdminPages } from '../../services/adminPagesApi';
import { listAdminProjects } from '../../services/adminProjectsApi';
import { listAdminSkills } from '../../services/adminSkillsApi';
import { listAdminMessages } from '../../services/adminMessagesApi';
import { getAnalyticsOverview } from '../../services/adminAnalyticsApi';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Icon } from '../../components/ui/Icon';
import { Skeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { Button } from '../../components/ui/Button';

export function Dashboard() {
  useDocumentTitle('Dashboard — DevStudio CMS');
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [recentMessages, setRecentMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const [
        pages,
        publishedProjects,
        draftProjects,
        visibleSkills,
        unreadMessages,
        latestMessages,
        analyticsOverview,
      ] = await Promise.all([
        listAdminPages({ signal }),
        listAdminProjects({ publicationStatus: 'published', page: 1, limit: 1 }, { signal }),
        listAdminProjects({ publicationStatus: 'draft', page: 1, limit: 1 }, { signal }),
        listAdminSkills({ isVisible: true }, { signal }),
        listAdminMessages({ status: 'unread', page: 1, limit: 1 }, { signal }),
        listAdminMessages({ page: 1, limit: 5 }, { signal }),
        getAnalyticsOverview({ range: '30d' }, { signal }),
      ]);

      setStats({
        totalPages: pages.length,
        publishedProjects: publishedProjects.pagination.total,
        draftProjects: draftProjects.pagination.total,
        visibleSkills: visibleSkills.length,
        unreadMessages: unreadMessages.pagination.total,
      });
      setAnalytics(analyticsOverview);
      setRecentMessages(latestMessages.messages);
    } catch (err) {
      if (err.name === 'AbortError') return;
      setError(err.message || 'Unable to load dashboard metrics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadDashboard(controller.signal);
    return () => controller.abort();
  }, [loadDashboard]);

  const kpis = stats
    ? [
        { label: 'Published Projects', value: stats.publishedProjects, icon: 'work', to: '/admin/projects' },
        { label: 'Draft Projects', value: stats.draftProjects, icon: 'edit_note', to: '/admin/projects' },
        { label: 'Visible Skills', value: stats.visibleSkills, icon: 'code', to: '/admin/skills' },
        { label: 'Managed Pages', value: stats.totalPages, icon: 'layers', to: '/admin/pages' },
        { label: 'Unread Messages', value: stats.unreadMessages, icon: 'mail', to: '/admin/messages' },
      ]
    : [];

  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono text-label-sm uppercase tracking-wider text-primary">Overview</p>
        <h1 className="mt-1 font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
          Dashboard Overview
        </h1>
        <p className="mt-1 text-body-sm text-on-surface-variant">
          Live content counts loaded directly from your MongoDB database.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-5" aria-busy="true">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-28 w-full rounded-md" />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          icon="cloud_off"
          title="Unable to load dashboard statistics"
          description={error}
          action={
            <Button variant="secondary" icon="refresh" onClick={() => loadDashboard()}>
              Retry
            </Button>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-5">
            {kpis.map((kpi) => (
              <Link key={kpi.label} to={kpi.to} className="block">
                <Card variant="interactive" className="space-y-3 h-full">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-md text-on-surface-variant">
                      {kpi.label}
                    </span>
                    <Icon name={kpi.icon} size={19} className="text-primary" />
                  </div>
                  <p className="font-mono text-headline-md text-on-surface tabular-nums">
                    {kpi.value}
                  </p>
                </Card>
              </Link>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <Card variant="default" className="lg:col-span-7 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-headline-sm text-on-surface">
                  Privacy-First Analytics (Last 30 Days)
                </h2>
                <Link
                  to="/admin/analytics"
                  className="font-label text-label-md text-primary hover:underline"
                >
                  Open Analytics
                </Link>
              </div>
              {analytics ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="rounded border border-outline-variant bg-surface-container-lowest p-4">
                    <span className="text-label-md text-on-surface-variant block">Visitors</span>
                    <span className="font-mono text-headline-sm text-on-surface tabular-nums">
                      {analytics.totalVisitors}
                    </span>
                  </div>
                  <div className="rounded border border-outline-variant bg-surface-container-lowest p-4">
                    <span className="text-label-md text-on-surface-variant block">Unique</span>
                    <span className="font-mono text-headline-sm text-on-surface tabular-nums">
                      {analytics.uniqueVisitors}
                    </span>
                  </div>
                  <div className="rounded border border-outline-variant bg-surface-container-lowest p-4">
                    <span className="text-label-md text-on-surface-variant block">Sessions</span>
                    <span className="font-mono text-headline-sm text-on-surface tabular-nums">
                      {analytics.totalSessions}
                    </span>
                  </div>
                  <div className="rounded border border-outline-variant bg-surface-container-lowest p-4">
                    <span className="text-label-md text-on-surface-variant block">Page Views</span>
                    <span className="font-mono text-headline-sm text-primary tabular-nums">
                      {analytics.totalPageViews}
                    </span>
                  </div>
                </div>
              ) : (
                <p className="text-body-sm text-on-surface-variant">
                  No analytics records yet.
                </p>
              )}
              <p className="text-body-sm text-on-surface-variant">
                Only visitors who explicitly opt in are counted. No IP addresses or browser fingerprints are stored.
              </p>
            </Card>

            <Card variant="default" className="lg:col-span-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-headline-sm text-on-surface">
                  Recent Contact Messages
                </h2>
                <Link
                  to="/admin/messages"
                  className="font-label text-label-md text-primary hover:underline"
                >
                  Open inbox
                </Link>
              </div>
              {recentMessages.length === 0 ? (
                <p className="text-body-sm text-on-surface-variant py-6 text-center">
                  No contact messages yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {recentMessages.map((msg) => (
                    <Link
                      key={msg.id}
                      to="/admin/messages"
                      className="block rounded border border-outline-variant bg-surface-container-lowest p-3.5 hover:border-outline transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-body-sm font-medium text-on-surface truncate">
                          {msg.name}
                        </span>
                        {msg.status === 'unread' && (
                          <Badge tone="primary" dot>
                            Unread
                          </Badge>
                        )}
                      </div>
                      <p className="mt-1 text-body-sm text-on-surface-variant truncate">
                        {msg.subject}
                      </p>
                      <p className="mt-1 font-mono text-[11px] text-outline">
                        {new Date(msg.createdAt).toLocaleString()}
                      </p>
                    </Link>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
