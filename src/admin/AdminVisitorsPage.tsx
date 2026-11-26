import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Eye,
  Globe,
  Laptop,
  RefreshCw,
  Search,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  aggregateVisitorAnalytics,
  subscribeVisitorEvents,
  type RawVisitorEvent,
} from '../services/firestorePortfolio';

type TimeRange = 'today' | '7d' | '30d' | '90d';
type Granularity = 'daily' | 'weekly' | 'monthly';
type ActivityDateFilter = 'all' | 'today' | '7d' | '30d';

const RANGE_OPTIONS: Array<{ id: TimeRange; label: string }> = [
  { id: 'today', label: 'Today' },
  { id: '7d', label: 'Last 7 Days' },
  { id: '30d', label: 'Last 30 Days' },
  { id: '90d', label: 'Last 90 Days' },
];

const GRANULARITY_OPTIONS: Array<{ id: Granularity; label: string }> = [
  { id: 'daily', label: 'Daily' },
  { id: 'weekly', label: 'Weekly' },
  { id: 'monthly', label: 'Monthly' },
];

function formatVisitDateTime(iso: string): string {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function AdminVisitorsPage() {
  const [range, setRange] = useState<TimeRange>('30d');
  const [granularity, setGranularity] = useState<Granularity>('daily');
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState<ActivityDateFilter>('all');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const [rawEvents, setRawEvents] = useState<RawVisitorEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    const unsubscribe = subscribeVisitorEvents(
      (events) => {
        setRawEvents(events);
        setLastUpdated(new Date());
        setLoading(false);
      },
      (err) => {
        setError(err.message || 'Failed to subscribe to visitor analytics.');
        setLoading(false);
      }
    );
    return () => unsubscribe();
  }, []);

  const data = useMemo(
    () =>
      aggregateVisitorAnalytics(rawEvents, {
        range,
        granularity,
        q: search,
        dateFilter,
        page,
        pageSize,
      }),
    [rawEvents, range, granularity, search, dateFilter, page]
  );

  const summary = data.summary;
  const totalPages = Math.max(1, Math.ceil(data.activityTotal / pageSize));

  const statCards = [
    {
      label: 'Total Visitors',
      value: summary.totalVisitors,
      icon: Users,
      accent: 'text-[#4E5344]',
    },
    {
      label: 'Unique Visitors',
      value: summary.uniqueVisitors,
      icon: Activity,
      accent: 'text-[#9E824D]',
    },
    {
      label: "Today's Visitors",
      value: summary.todayVisitors,
      icon: CalendarDays,
      accent: 'text-[#4E5344]',
    },
    {
      label: 'Visitors This Week',
      value: summary.weekVisitors,
      icon: TrendingUp,
      accent: 'text-[#4E5344]',
    },
    {
      label: 'Visitors This Month',
      value: summary.monthVisitors,
      icon: Globe,
      accent: 'text-[#9E824D]',
    },
    {
      label: 'Total Page Views',
      value: summary.totalPageViews,
      icon: Eye,
      accent: 'text-[#262921]',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Action & Filter Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white border border-[#282B23]/10 p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          {RANGE_OPTIONS.map((opt) => {
            const active = range === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setRange(opt.id);
                  setPage(1);
                }}
                aria-pressed={active}
                className={`px-3.5 py-2 text-xs font-medium tracking-[0.1em] uppercase transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#3B3F33] text-[#F5F0E8]'
                    : 'bg-[#F7F4EE] text-[#4B4F43] hover:bg-[#EDE7DC]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center border border-[#282B23]/15 bg-[#FAF8F4]">
            {GRANULARITY_OPTIONS.map((opt) => {
              const active = granularity === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setGranularity(opt.id)}
                  aria-pressed={active}
                  className={`px-3 py-1.5 text-[11px] font-medium tracking-[0.1em] uppercase transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#4E5344] text-[#F5F0E8]'
                      : 'text-[#585C50] hover:text-[#262921]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-2 border border-[#282B23]/18 bg-white text-xs font-medium tracking-[0.12em] uppercase text-[#4E5344]">
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Live Sync</span>
          </div>

          {lastUpdated && (
            <span className="text-[11px] text-[#6B705F] tabular-nums">
              Updated{' '}
              {lastUpdated.toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          )}
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div
          role="alert"
          className="p-4 bg-[#FDF3F2] border border-[#9B3B2E]/30 flex items-center justify-between gap-4 text-sm text-[#8B2E22]"
        >
          <span>{error}</span>
        </div>
      )}

      {/* 6 Summary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white border border-[#282B23]/10 p-4 sm:p-5 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-medium tracking-[0.12em] uppercase text-[#6B705F]">
                  {card.label}
                </p>
                <Icon
                  className={`w-4 h-4 shrink-0 ${card.accent}`}
                  aria-hidden="true"
                />
              </div>
              {loading ? (
                <div className="mt-3 h-8 w-16 bg-[#EDE7DC] animate-pulse" />
              ) : (
                <p className="mt-3 text-2xl font-semibold text-[#262921] tabular-nums">
                  {card.value.toLocaleString()}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Empty State Banner */}
      {!loading && data.summary.totalPageViews === 0 && (
        <div className="bg-white border border-[#282B23]/10 p-8 text-center">
          <Globe
            className="w-8 h-8 text-[#9E824D] mx-auto mb-3"
            aria-hidden="true"
          />
          <h2 className="text-lg font-semibold text-[#262921]">
            No visitor traffic recorded yet
          </h2>
          <p className="mt-1.5 text-sm text-[#585C50] max-w-md mx-auto">
            Public portfolio visits are recorded to Firestore in real time.
            Open the public portfolio page to record your first visit.
          </p>
        </div>
      )}

      {/* Main Chart + Top Pages Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-8 bg-white border border-[#282B23]/10 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="text-sm font-semibold tracking-[0.06em] uppercase text-[#262921]">
                Visitors Over Time
              </h2>
              <p className="text-xs text-[#6B705F] mt-0.5">
                Sessions, unique visitors, and public page views
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-[#585C50]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-[#4E5344] inline-block" />
                Page Views
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-[#B79C66] inline-block" />
                Visitors
              </span>
            </div>
          </div>

          <div className="h-72 w-full">
            {loading ? (
              <div className="h-full w-full bg-[#FAF8F4] animate-pulse" />
            ) : data.series.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={data.series}
                  margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="viewsFill" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="5%"
                        stopColor="#4E5344"
                        stopOpacity={0.28}
                      />
                      <stop
                        offset="95%"
                        stopColor="#4E5344"
                        stopOpacity={0.02}
                      />
                    </linearGradient>
                    <linearGradient
                      id="visitorsFill"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor="#B79C66"
                        stopOpacity={0.3}
                      />
                      <stop
                        offset="95%"
                        stopColor="#B79C66"
                        stopOpacity={0.02}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5DFD2" />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11, fill: '#6B705F' }}
                    stroke="#D6CFC0"
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: '#6B705F' }}
                    stroke="#D6CFC0"
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FAF8F4',
                      borderColor: 'rgba(40,43,35,0.18)',
                      fontSize: '12px',
                      color: '#262921',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="pageViews"
                    name="Page Views"
                    stroke="#4E5344"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#viewsFill)"
                  />
                  <Area
                    type="monotone"
                    dataKey="visitors"
                    name="Visitors"
                    stroke="#B79C66"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#visitorsFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center bg-[#FAF8F4] border border-[#282B23]/8 text-sm text-[#6B705F]">
                No traffic points in the selected period.
              </div>
            )}
          </div>
        </section>

        {/* Top Pages Panel */}
        <section className="lg:col-span-4 bg-white border border-[#282B23]/10 p-5 sm:p-6 flex flex-col">
          <h2 className="text-sm font-semibold tracking-[0.06em] uppercase text-[#262921]">
            Top Pages
          </h2>
          <p className="text-xs text-[#6B705F] mt-0.5 mb-5">
            Most visited public routes in range
          </p>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((slot) => (
                <div key={slot} className="h-10 bg-[#EDE7DC] animate-pulse" />
              ))}
            </div>
          ) : data.topPages.length > 0 ? (
            <div className="space-y-4">
              {data.topPages.map((item) => (
                <div key={item.pagePath}>
                  <div className="flex items-center justify-between text-xs mb-1.5 gap-2">
                    <span className="font-medium text-[#262921] truncate">
                      {item.pagePath}
                    </span>
                    <span className="text-[#585C50] tabular-nums shrink-0">
                      {item.views.toLocaleString()} ({item.percentage}%)
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-[#EDE7DC] overflow-hidden">
                    <div
                      className="h-full bg-[#4E5344]"
                      style={{
                        width: `${Math.max(4, Math.min(100, item.percentage))}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-sm text-[#6B705F] bg-[#FAF8F4] border border-[#282B23]/8 p-6 text-center">
              No page views recorded in this range.
            </div>
          )}
        </section>
      </div>

      {/* Breakdown Panels */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <BreakdownCard
          title="Device Breakdown"
          icon={<Laptop className="w-4 h-4 text-[#4E5344]" aria-hidden="true" />}
          items={data.breakdowns.devices}
          loading={loading}
        />
        <BreakdownCard
          title="Browsers"
          items={data.breakdowns.browsers}
          loading={loading}
        />
        <BreakdownCard
          title="Referrers"
          items={data.breakdowns.referrers}
          loading={loading}
        />
        <BreakdownCard
          title="Locations"
          icon={<Globe className="w-4 h-4 text-[#9E824D]" aria-hidden="true" />}
          items={data.breakdowns.countries}
          loading={loading}
        />
      </div>

      {/* Visitor Activity Table */}
      <section className="bg-white border border-[#282B23]/10">
        <div className="p-4 sm:p-5 border-b border-[#282B23]/10 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold tracking-[0.06em] uppercase text-[#262921]">
              Visitor Activity Log
            </h2>
            <p className="text-xs text-[#6B705F] mt-0.5 tabular-nums">
              {`${data.activityTotal.toLocaleString()} recorded visits`}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative min-w-[220px]">
              <Search
                className="w-4 h-4 text-[#6B705F] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search page, browser, referrer..."
                aria-label="Search visitor activity"
                className="w-full pl-9 pr-3 py-2 bg-[#FAF8F4] border border-[#282B23]/15 text-sm text-[#262921] placeholder:text-[#8A8E82] focus:outline-none focus:border-[#4E5344]"
              />
            </div>

            <select
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.target.value as ActivityDateFilter);
                setPage(1);
              }}
              aria-label="Filter activity by date"
              className="px-3 py-2 bg-[#FAF8F4] border border-[#282B23]/15 text-sm text-[#262921] focus:outline-none focus:border-[#4E5344]"
            >
              <option value="all">All Dates</option>
              <option value="today">Today</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#282B23]/10 bg-[#FAF8F4] text-[11px] font-semibold tracking-[0.12em] uppercase text-[#585C50]">
                <th className="py-3 px-4">Visit Date</th>
                <th className="py-3 px-4">Page Visited</th>
                <th className="py-3 px-4">Referrer</th>
                <th className="py-3 px-4">Device</th>
                <th className="py-3 px-4">Browser</th>
                <th className="py-3 px-4">Country / Region</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#282B23]/8 text-sm">
              {loading ? (
                [1, 2, 3, 4].map((slot) => (
                  <tr key={slot}>
                    <td colSpan={6} className="p-4">
                      <div className="h-5 bg-[#EDE7DC] animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : data.activity.length > 0 ? (
                data.activity.map((row) => (
                  <tr
                    key={row.id}
                    className="hover:bg-[#FAF8F4]/70 transition-colors"
                  >
                    <td className="py-3 px-4 text-xs text-[#4B4F43] whitespace-nowrap tabular-nums">
                      {formatVisitDateTime(row.visitedAt)}
                    </td>
                    <td className="py-3 px-4 font-medium text-[#262921] whitespace-nowrap">
                      {row.pagePath}
                    </td>
                    <td className="py-3 px-4 text-xs text-[#585C50] whitespace-nowrap">
                      {row.referrer}
                    </td>
                    <td className="py-3 px-4 text-xs text-[#4B4F43] whitespace-nowrap">
                      {row.deviceType}
                    </td>
                    <td className="py-3 px-4 text-xs text-[#4B4F43] whitespace-nowrap">
                      {row.browser}
                    </td>
                    <td className="py-3 px-4 text-xs text-[#4B4F43] whitespace-nowrap">
                      {row.country}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={6}
                    className="py-10 px-4 text-center text-sm text-[#6B705F]"
                  >
                    No matching visitor activity records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="px-4 sm:px-5 py-3.5 border-t border-[#282B23]/10 flex items-center justify-between gap-4 text-xs text-[#585C50]">
          <span className="tabular-nums">
            Page {page} of {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              aria-label="Previous page"
              className="px-3 py-1.5 border border-[#282B23]/18 bg-white hover:bg-[#F7F4EE] disabled:opacity-45 inline-flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Prev</span>
            </button>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              aria-label="Next page"
              className="px-3 py-1.5 border border-[#282B23]/18 bg-white hover:bg-[#F7F4EE] disabled:opacity-45 inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

function BreakdownCard({
  title,
  icon,
  items,
  loading,
}: {
  title: string;
  icon?: React.ReactNode;
  items: Array<{ name: string; count: number }>;
  loading: boolean;
}) {
  const total = items.reduce((sum, item) => sum + item.count, 0);

  return (
    <div className="bg-white border border-[#282B23]/10 p-4 sm:p-5 flex flex-col">
      <div className="flex items-center justify-between gap-2 mb-4">
        <h3 className="text-xs font-semibold tracking-[0.12em] uppercase text-[#262921]">
          {title}
        </h3>
        {icon}
      </div>

      {loading ? (
        <div className="space-y-2.5">
          {[1, 2, 3].map((slot) => (
            <div key={slot} className="h-5 bg-[#EDE7DC] animate-pulse" />
          ))}
        </div>
      ) : items.length > 0 ? (
        <ul className="space-y-2.5 text-xs">
          {items.map((item) => {
            const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
            return (
              <li
                key={item.name}
                className="flex items-center justify-between gap-3"
              >
                <span className="text-[#4B4F43] truncate">{item.name}</span>
                <span className="text-[#262921] font-medium tabular-nums shrink-0">
                  {item.count.toLocaleString()} ({pct}%)
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-xs text-[#6B705F]">No data yet</p>
      )}
    </div>
  );
}
