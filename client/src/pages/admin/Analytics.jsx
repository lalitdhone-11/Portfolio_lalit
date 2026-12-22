import { useState, useEffect, useCallback, useRef } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  getAnalyticsOverview,
  getAnalyticsTrends,
  getAnalyticsPages,
  getAnalyticsSources,
  getAnalyticsDevices,
  getAnalyticsBrowsers,
  getAnalyticsOs,
  getPrivacySettings,
  updatePrivacySettings,
  runAnalyticsCleanup,
} from '../../services/adminAnalyticsApi';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { DataTable } from '../../components/ui/DataTable';
import { Skeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { Icon } from '../../components/ui/Icon';
import { cn } from '../../utils/cn';

const RANGES = ['7d', '30d', '90d', 'custom'];

function formatDuration(seconds = 0) {
  if (!seconds || seconds < 1) return '0s';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

function BreakdownCard({ title, rows, emptyText }) {
  return (
    <Card variant="default" className="space-y-4">
      <h2 className="font-headline text-headline-sm text-on-surface">{title}</h2>
      {!rows || rows.length === 0 ? (
        <p className="text-body-sm text-on-surface-variant py-4">{emptyText}</p>
      ) : (
        <div className="space-y-3">
          {rows.map((item) => (
            <div key={item.category || item.source} className="space-y-1.5">
              <div className="flex items-center justify-between text-body-sm">
                <span className="text-on-surface capitalize">{item.category || item.source}</span>
                <span className="font-mono text-label-sm text-primary tabular-nums">
                  {item.count} ({item.percentage}%)
                </span>
              </div>
              <div className="h-2 rounded-full bg-surface-container-highest overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary-container"
                  style={{ width: `${Math.max(item.percentage, item.count > 0 ? 2 : 0)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

export function Analytics() {
  useDocumentTitle('Visitor Analytics — DevStudio CMS');
  const [range, setRange] = useState('30d');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const [data, setData] = useState(null);
  const [loadedRangeLabel, setLoadedRangeLabel] = useState('');
  const [privacy, setPrivacy] = useState(null);
  const [retentionInput, setRetentionInput] = useState(90);
  const [enabledInput, setEnabledInput] = useState(true);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [privacyError, setPrivacyError] = useState('');
  const [privacyNotice, setPrivacyNotice] = useState('');
  const [privacySaving, setPrivacySaving] = useState(false);
  const [cleaning, setCleaning] = useState(false);

  const requestSeqRef = useRef(0);

  const customRangeIncomplete = range === 'custom' && (!from || !to);
  const customRangeInvalid = range === 'custom' && from && to && new Date(to) < new Date(from);

  // Load privacy settings once on mount (not on every date-range switch)
  const loadPrivacy = useCallback(async (signal) => {
    try {
      const privacyData = await getPrivacySettings({ signal });
      setPrivacy(privacyData);
      if (privacyData) {
        setRetentionInput(privacyData.retentionDays);
        setEnabledInput(privacyData.enabled);
      }
    } catch (err) {
      if (err.name === 'AbortError') return;
      setPrivacyError(err.message || 'Unable to load privacy settings.');
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadPrivacy(controller.signal);
    return () => controller.abort();
  }, [loadPrivacy]);

  const loadMetrics = useCallback(
    async ({ signal, silent = false } = {}) => {
      if (range === 'custom' && (!from || !to)) {
        setData(null);
        setLoadedRangeLabel('');
        setLoading(false);
        setError('');
        return;
      }
      if (range === 'custom' && new Date(to) < new Date(from)) {
        setData(null);
        setLoadedRangeLabel('');
        setLoading(false);
        setError('End date must be on or after start date.');
        return;
      }

      const seq = ++requestSeqRef.current;
      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError('');

      try {
        const query = { range, from, to };
        const [overview, trends, pages, sources, devices, browsers, os] = await Promise.all([
          getAnalyticsOverview(query, { signal }),
          getAnalyticsTrends(query, { signal }),
          getAnalyticsPages(query, { signal }),
          getAnalyticsSources(query, { signal }),
          getAnalyticsDevices(query, { signal }),
          getAnalyticsBrowsers(query, { signal }),
          getAnalyticsOs(query, { signal }),
        ]);

        // Discard stale responses if the user switched ranges before completion
        if (seq !== requestSeqRef.current) return;

        setData({ overview, trends, pages, sources, devices, browsers, os });
        setLoadedRangeLabel(range === 'custom' ? `${from} → ${to}` : range);
      } catch (err) {
        if (err.name === 'AbortError' || signal?.aborted || seq !== requestSeqRef.current) return;
        setError(err.message || 'Unable to load analytics data.');
      } finally {
        if (!signal?.aborted && seq === requestSeqRef.current) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [range, from, to]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadMetrics({ signal: controller.signal, silent: false });
    return () => controller.abort();
  }, [loadMetrics]);

  const handleRangeSelect = (nextRange) => {
    setRange(nextRange);
    setError('');
    if (nextRange === 'custom' && (!from || !to)) {
      setData(null);
      setLoadedRangeLabel('');
    }
  };

  const handleSavePrivacy = async (e) => {
    e.preventDefault();
    setPrivacyNotice('');
    setPrivacyError('');

    const days = Number(retentionInput);
    if (!Number.isInteger(days) || days < 7 || days > 365) {
      setPrivacyError('Retention period must be a whole number between 7 and 365 days.');
      return;
    }

    setPrivacySaving(true);
    try {
      const updated = await updatePrivacySettings({
        enabled: enabledInput,
        retentionDays: days,
      });
      setPrivacy(updated);
      setPrivacyNotice('Privacy and retention settings saved.');
    } catch (err) {
      setPrivacyError(err.message || 'Failed to save privacy settings.');
    } finally {
      setPrivacySaving(false);
    }
  };

  const handleCleanup = async () => {
    setPrivacyNotice('');
    setPrivacyError('');
    setCleaning(true);
    try {
      const res = await runAnalyticsCleanup();
      setPrivacyNotice(
        `Cleanup complete: removed ${res.deleted.visitors} visitors, ${res.deleted.sessions} sessions, ${res.deleted.pageViews} page views.`
      );
      // Silent refresh keeps the success banner mounted and visible
      await Promise.all([loadMetrics({ silent: true }), loadPrivacy()]);
    } catch (err) {
      setPrivacyError(err.message || 'Failed to run retention cleanup.');
    } finally {
      setCleaning(false);
    }
  };

  const kpis = data?.overview
    ? [
        { label: 'Total Visitors', value: data.overview.totalVisitors },
        { label: 'Unique Visitors', value: data.overview.uniqueVisitors },
        { label: 'Total Sessions', value: data.overview.totalSessions },
        { label: 'Page Views', value: data.overview.totalPageViews },
        { label: 'Pages / Session', value: data.overview.avgPagesPerSession },
        { label: 'Avg. Duration', value: formatDuration(data.overview.avgSessionDurationSeconds) },
      ]
    : [];

  const pageColumns = [
    { key: 'pagePath', header: 'Page Path', render: (r) => <span className="font-mono text-label-sm text-primary">{r.pagePath}</span> },
    { key: 'views', header: 'Views', align: 'right', render: (r) => <span className="font-mono tabular-nums">{r.views}</span> },
    { key: 'uniqueVisitors', header: 'Unique Visitors', align: 'right', render: (r) => <span className="font-mono tabular-nums">{r.uniqueVisitors}</span> },
    { key: 'percentage', header: 'Share', align: 'right', render: (r) => <span className="font-mono tabular-nums">{r.percentage}%</span> },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-label-sm uppercase tracking-wider text-primary">
            Privacy-First Telemetry
          </p>
          <h1 className="mt-1 font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
            Visitor Analytics
          </h1>
          <p className="mt-1 text-body-sm text-on-surface-variant">
            Aggregated opt-in metrics only. Zero individual visitor IDs, IPs, or fingerprints.
          </p>
        </div>

        <div className="flex flex-wrap gap-1 rounded border border-outline-variant bg-surface-container-low p-1 self-start">
          {RANGES.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => handleRangeSelect(r)}
              aria-pressed={range === r}
              className={cn(
                'px-3 py-1.5 rounded font-mono text-label-sm capitalize transition-colors',
                range === r
                  ? 'bg-primary-container text-on-primary-container'
                  : 'text-on-surface-variant hover:text-on-surface'
              )}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {range === 'custom' && (
        <Card variant="default" padding="p-4" className="flex flex-wrap items-end gap-4">
          <Input id="an-from" type="date" label="From" value={from} onChange={(e) => setFrom(e.target.value)} />
          <Input id="an-to" type="date" label="To" value={to} onChange={(e) => setTo(e.target.value)} />
          {refreshing && (
            <span className="font-mono text-label-sm text-outline pb-2.5">Refreshing...</span>
          )}
        </Card>
      )}

      {customRangeIncomplete ? (
        <EmptyState
          icon="date_range"
          title="Select a custom date range"
          description="Choose both a start date and an end date above to load analytics for that period."
        />
      ) : customRangeInvalid ? (
        <EmptyState
          icon="error"
          title="Invalid date range"
          description="The end date must be on or after the start date."
        />
      ) : loading ? (
        <div className="space-y-6" aria-busy="true">
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
            {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-24 rounded-md" />)}
          </div>
          <Skeleton className="h-72 rounded-md" />
        </div>
      ) : error ? (
        <EmptyState
          icon="cloud_off"
          title="Unable to load analytics"
          description={error}
          action={<Button variant="secondary" icon="refresh" onClick={() => loadMetrics()}>Retry</Button>}
        />
      ) : data ? (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            {kpis.map((kpi) => (
              <Card key={kpi.label} variant="default" padding="p-4" className="space-y-2">
                <span className="block font-label text-label-md text-on-surface-variant">{kpi.label}</span>
                <span className="block font-mono text-headline-sm text-on-surface tabular-nums">{kpi.value}</span>
              </Card>
            ))}
          </div>

          <Card variant="default" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-on-surface">Traffic Trends</h2>
              <Badge tone="neutral">{loadedRangeLabel || range}</Badge>
            </div>
            {data.trends.length === 0 ? (
              <p className="text-body-sm text-on-surface-variant py-12 text-center">
                No consented traffic recorded for this date range yet.
              </p>
            ) : (
              <div className="h-64 w-full" role="img" aria-label="Daily visitors, sessions, and page views chart">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.trends} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <CartesianGrid stroke="#272A31" strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="date" stroke="#8C909F" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#8C909F" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#191B23',
                        border: '1px solid #424754',
                        borderRadius: '8px',
                        color: '#E1E2EC',
                        fontSize: '12px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="pageViews"
                      name="Page Views"
                      stroke="#4D8EFF"
                      fill="#4D8EFF"
                      fillOpacity={0.18}
                      strokeWidth={2}
                      dot={{ r: 3, fill: '#4D8EFF' }}
                      activeDot={{ r: 5 }}
                    />
                    <Area
                      type="monotone"
                      dataKey="sessions"
                      name="Sessions"
                      stroke="#34D399"
                      fill="transparent"
                      strokeWidth={2}
                      dot={{ r: 3, fill: '#34D399' }}
                      activeDot={{ r: 5 }}
                    />
                    <Area
                      type="monotone"
                      dataKey="visitors"
                      name="Visitors"
                      stroke="#ADC6FF"
                      fill="transparent"
                      strokeWidth={2}
                      dot={{ r: 3, fill: '#ADC6FF' }}
                      activeDot={{ r: 5 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-4">
              <h2 className="font-headline text-headline-sm text-on-surface">Most Visited Pages</h2>
              <DataTable
                columns={pageColumns}
                rows={data.pages}
                rowKey="pagePath"
                emptyTitle="No page views yet"
                emptyDescription="Consented public page views will appear here."
              />
            </div>
            <div className="lg:col-span-5">
              <BreakdownCard
                title="Traffic Sources"
                rows={data.sources}
                emptyText="No referrer data available."
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <BreakdownCard title="Devices" rows={data.devices} emptyText="No device data yet." />
            <BreakdownCard title="Browsers" rows={data.browsers} emptyText="No browser data yet." />
            <BreakdownCard title="Operating Systems" rows={data.os} emptyText="No OS data yet." />
          </div>
        </>
      ) : null}

      {/* Privacy & Retention Controls stay mounted independently so errors/notices never wipe charts */}
      {privacy && (
        <Card variant="elevated" className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-headline text-headline-sm text-on-surface">
                Privacy & Retention Controls
              </h2>
              <p className="text-body-sm text-on-surface-variant">
                Aggregate consent metrics only—no individual visitor surveillance.
              </p>
            </div>
            <Badge tone={privacy.enabled ? 'success' : 'neutral'} dot>
              {privacy.enabled ? 'Analytics Enabled' : 'Analytics Paused'}
            </Badge>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card variant="lowest" padding="p-4">
              <span className="text-label-md text-on-surface-variant block">Active Consented</span>
              <span className="font-mono text-headline-sm text-on-surface tabular-nums">{privacy.consentedVisitors}</span>
            </Card>
            <Card variant="lowest" padding="p-4">
              <span className="text-label-md text-on-surface-variant block">Accepted Total</span>
              <span className="font-mono text-headline-sm text-success tabular-nums">{privacy.acceptedCount}</span>
            </Card>
            <Card variant="lowest" padding="p-4">
              <span className="text-label-md text-on-surface-variant block">Rejected Total</span>
              <span className="font-mono text-headline-sm text-on-surface tabular-nums">{privacy.rejectedCount}</span>
            </Card>
            <Card variant="lowest" padding="p-4">
              <span className="text-label-md text-on-surface-variant block">Withdrawn Total</span>
              <span className="font-mono text-headline-sm text-warning tabular-nums">{privacy.withdrawnCount}</span>
            </Card>
          </div>

          {privacyNotice && (
            <div role="status" className="rounded border border-success/30 bg-success/10 px-4 py-2.5 text-body-sm text-success flex items-center gap-2">
              <Icon name="check_circle" size={18} />
              <span>{privacyNotice}</span>
            </div>
          )}

          {privacyError && (
            <div role="alert" className="rounded border border-error/40 bg-error-container/50 px-4 py-2.5 text-body-sm text-error flex items-center gap-2">
              <Icon name="error" size={18} />
              <span>{privacyError}</span>
            </div>
          )}

          <form onSubmit={handleSavePrivacy} noValidate className="flex flex-wrap items-end gap-4 pt-2 border-t border-outline-variant">
            <label className="inline-flex items-center gap-2 text-body-sm text-on-surface pb-2.5">
              <input
                type="checkbox"
                checked={enabledInput}
                onChange={(e) => setEnabledInput(e.target.checked)}
                className="rounded border-outline-variant"
              />
              <span>Enable opt-in analytics collection</span>
            </label>

            <Input
              id="ret-days"
              type="number"
              min={7}
              max={365}
              label="Retention (days)"
              value={retentionInput}
              onChange={(e) => setRetentionInput(e.target.value)}
              className="w-40"
            />

            <Button type="submit" variant="primary" size="sm" icon="save" disabled={privacySaving}>
              {privacySaving ? 'Saving...' : 'Save Settings'}
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              icon="cleaning_services"
              disabled={cleaning}
              onClick={handleCleanup}
            >
              {cleaning ? 'Cleaning...' : 'Run Retention Cleanup'}
            </Button>
          </form>
        </Card>
      )}
    </div>
  );
}
