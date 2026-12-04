"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Eye,
  FileText,
  FolderKanban,
  LogOut,
  MessageSquareQuote,
  RefreshCw,
  TrendingUp,
} from "lucide-react";

const RANGES = [
  { label: "7D", value: 7 },
  { label: "30D", value: 30 },
  { label: "90D", value: 90 },
  { label: "1Y", value: 365 },
];

const numberFormat = new Intl.NumberFormat("en-US");

function formatNumber(value) {
  return numberFormat.format(Number(value) || 0);
}

function formatDate(value, options = { month: "short", day: "numeric" }) {
  return new Date(value + "T00:00:00Z").toLocaleDateString("en-US", {
    ...options,
    timeZone: "UTC",
  });
}

function MetricCard({ title, value, detail, icon: Icon, trend }) {
  return (
    <article className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[0_12px_35px_rgba(0,0,0,0.12)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-[var(--muted)]">{title}</p>
          <p className="mt-3 text-3xl font-bold tracking-tight text-[var(--foreground)]">
            {formatNumber(value)}
          </p>
        </div>
        <span className="rounded-xl p-3 text-[var(--accent)]" style={{ background: "color-mix(in srgb, var(--accent) 12%, transparent)" }}>
          <Icon size={21} />
        </span>
      </div>
      <div className="mt-4 flex min-h-5 items-center justify-between gap-2">
        <p className="text-xs text-[var(--muted)]">{detail}</p>
        {trend}
      </div>
    </article>
  );
}

function TrafficChart({ data, loading }) {
  const chart = useMemo(() => {
    if (!data?.length) return null;
    const width = 760;
    const height = 250;
    const left = 48;
    const right = 18;
    const top = 18;
    const bottom = 38;
    const plotWidth = width - left - right;
    const plotHeight = height - top - bottom;
    const max = Math.max(1, ...data.map((item) => item.views));
    const points = data.map((item, index) => {
      const x = left + (data.length === 1 ? plotWidth / 2 : (index / (data.length - 1)) * plotWidth);
      const y = top + plotHeight - (item.views / max) * plotHeight;
      return { x, y, ...item };
    });
    const line = points.map((point) => point.x + "," + point.y).join(" ");
    const area = "M " + points[0].x + " " + (top + plotHeight) + " L " +
      points.map((point) => point.x + " " + point.y).join(" L ") +
      " L " + points[points.length - 1].x + " " + (top + plotHeight) + " Z";
    const labels = [0, 1, 2, 3, 4, 5].map((slot) =>
      points[Math.round((slot / 5) * (points.length - 1))]
    ).filter(Boolean);
    return { width, height, left, top, plotWidth, plotHeight, max, points, line, area, labels };
  }, [data]);

  if (loading) {
    return <div className="h-[250px] animate-pulse rounded-xl bg-white/[0.035]" />;
  }

  if (!chart || !chart.points.length) {
    return <div className="flex h-[250px] items-center justify-center text-sm text-[var(--muted)]">No page-view data yet. Public page visits will appear here.</div>;
  }

  return (
    <svg viewBox={"0 0 " + chart.width + " " + chart.height} role="img" aria-label="Page views over time" className="h-auto w-full overflow-visible">
      <defs>
        <linearGradient id="traffic-area-gradient" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.28" />
          <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.015" />
        </linearGradient>
      </defs>
      {[0, 1, 2, 3].map((tick) => {
        const y = chart.top + (chart.plotHeight / 3) * tick;
        const value = Math.round(chart.max * (1 - tick / 3));
        return (
          <g key={tick}>
            <line x1={chart.left} x2={chart.width - 18} y1={y} y2={y} stroke="var(--border)" strokeDasharray="4 6" />
            <text x={chart.left - 10} y={y + 4} textAnchor="end" fill="var(--muted)" fontSize="10">{formatNumber(value)}</text>
          </g>
        );
      })}
      <path d={chart.area} fill="url(#traffic-area-gradient)" />
      <polyline points={chart.line} fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      {chart.points.length <= 31 && chart.points.map((point) => (
        <circle key={point.date} cx={point.x} cy={point.y} r="3.5" fill="var(--page-bg)" stroke="var(--accent)" strokeWidth="2" vectorEffect="non-scaling-stroke">
          <title>{formatDate(point.date)}: {formatNumber(point.views)} page views</title>
        </circle>
      ))}
      {chart.labels.map((point, index) => (
        <text key={index} x={point.x} y={chart.height - 8} textAnchor="middle" fill="var(--muted)" fontSize="10">
          {formatDate(point.date, chart.points.length > 100 ? { month: "short" } : { month: "short", day: "numeric" })}
        </text>
      ))}
    </svg>
  );
}

function ProgressRow({ label, total, published, color }) {
  const percentage = total > 0 ? Math.round((published / total) * 100) : 0;
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="text-[var(--foreground)]">{label}</span>
        <span className="text-[var(--muted)]">{formatNumber(published)} / {formatNumber(total)} published</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-white/10">
        <div className="h-full rounded-full transition-[width] duration-500" style={{ width: percentage + "%", background: color || "var(--accent)" }} />
      </div>
    </div>
  );
}

function TrafficSourceList({ items, total }) {
  const labels = {
    direct: "Direct",
    search: "Search engines",
    social: "Social media",
    referral: "Referral",
  };
  const colors = [
    "var(--accent)",
    "color-mix(in srgb, var(--accent) 68%, white)",
    "color-mix(in srgb, var(--accent) 42%, var(--muted))",
    "var(--muted)",
  ];

  if (!items?.length || total === 0) {
    return <p className="py-8 text-center text-sm text-[var(--muted)]">Traffic sources will appear after your first tracked visits.</p>;
  }

  return (
    <div className="space-y-4">
      {items.map((item, index) => {
        const percentage = Math.round((item.views / total) * 100);
        return (
          <div key={item.source} className="space-y-2">
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="text-[var(--foreground)]">{labels[item.source] || "Other"}</span>
              <span className="text-[var(--muted)]">{formatNumber(item.views)} · {percentage}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full" style={{ width: percentage + "%", background: colors[index % colors.length] }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function PageList({ items }) {
  if (!items?.length) {
    return <p className="py-8 text-center text-sm text-[var(--muted)]">Your most-viewed pages will appear here.</p>;
  }

  const max = Math.max(1, ...items.map((item) => item.views));
  return (
    <div className="space-y-4">
      {items.map((item, index) => (
        <div key={item.path} className="space-y-2">
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="min-w-0 truncate text-[var(--foreground)]" title={item.path}>{item.path}</span>
            <span className="shrink-0 text-[var(--muted)]">{formatNumber(item.views)}</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full" style={{ width: (item.views / max) * 100 + "%", background: "var(--accent)", opacity: 1 - index * 0.1 }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function AdminDashboard() {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);
  const [range, setRange] = useState(30);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAnalytics = useCallback(async (signal) => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/analytics?range=" + range, {
        cache: "no-store",
        signal,
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load dashboard analytics.");
      }
      setData(result);
    } catch (loadError) {
      if (loadError.name !== "AbortError") {
        setError(loadError.message || "Unable to load analytics.");
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [range]);

  useEffect(() => {
    const controller = new AbortController();
    loadAnalytics(controller.signal);
    return () => controller.abort();
  }, [loadAnalytics]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) throw new Error("Logout failed");
      router.replace("/admin/login");
      router.refresh();
    } catch (logoutError) {
      console.error(logoutError);
      setLoggingOut(false);
    }
  };

  const summary = data?.summary;
  const change = summary?.pageViewChange;
  const trend = change === null
    ? <span className="text-xs text-[var(--accent)]">New activity</span>
    : change === undefined
      ? null
      : <span className={"inline-flex items-center gap-1 text-xs " + (change >= 0 ? "text-[var(--accent)]" : "text-rose-400")}>
          {change >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
          {Math.abs(change)}% vs previous period
        </span>;

  const lastUpdated = data?.generatedAt
    ? new Date(data.generatedAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
    : "";

  return (
    <main className="min-h-screen bg-[var(--page-bg)] px-4 py-6 text-[var(--foreground)] sm:px-6 sm:py-8 lg:px-10">
      <div className="mx-auto max-w-7xl space-y-8">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-[var(--muted)]">
              <Activity size={14} className="text-[var(--accent)]" />
              Portfolio control center
            </div>
            <h1 className="text-2xl font-bold sm:text-3xl">
              Admin <span className="text-[var(--accent)]">Dashboard</span>
            </h1>
            <p className="mt-2 text-sm text-[var(--muted)]">
              A live overview of your portfolio content and website activity.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => loadAnalytics()}
              disabled={loading}
              aria-label="Refresh analytics"
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--border)] px-3 text-sm text-[var(--foreground)] transition hover:border-[var(--accent)] disabled:opacity-50"
            >
              <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--border)] px-4 text-sm transition hover:border-rose-500 hover:text-rose-400 disabled:opacity-50"
            >
              <LogOut size={16} />
              {loggingOut ? "Logging out..." : "Logout"}
            </button>
          </div>
        </header>

        {error && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            <span>{error}</span>
            <button type="button" onClick={() => loadAnalytics()} className="font-semibold underline underline-offset-4">Try again</button>
          </div>
        )}

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard title="Page Views" value={summary?.pageViews} detail={"Last " + range + " days"} icon={Eye} trend={trend} />
          <MetricCard title="Projects" value={summary?.totalProjects} detail={formatNumber(summary?.publishedProjects) + " published · " + formatNumber(summary?.draftProjects) + " drafts"} icon={FolderKanban} />
          <MetricCard title="Blog Posts" value={summary?.totalPosts} detail={formatNumber(summary?.publishedPosts) + " published · " + formatNumber(summary?.draftPosts) + " drafts"} icon={FileText} />
          <MetricCard title="Reviews" value={summary?.totalReviews} detail={formatNumber(summary?.approvedReviews) + " approved · " + formatNumber(summary?.pendingReviews) + " pending"} icon={MessageSquareQuote} />
        </section>

        <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[0_12px_35px_rgba(0,0,0,0.12)] sm:p-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <TrendingUp size={18} className="text-[var(--accent)]" />
                <h2 className="text-lg font-semibold">Website Traffic</h2>
              </div>
              <p className="mt-1 text-xs text-[var(--muted)]">Page views recorded across your public portfolio pages.</p>
            </div>
            <div className="flex rounded-xl border border-[var(--border)] bg-black/10 p-1" aria-label="Analytics date range">
              {RANGES.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setRange(item.value)}
                  aria-pressed={range === item.value}
                  className="rounded-lg px-3 py-1.5 text-xs font-semibold transition"
                  style={range === item.value ? { background: "var(--accent)", color: "#07110c" } : { color: "var(--muted)" }}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
          <TrafficChart data={data?.dailyViews} loading={loading && !data} />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted)]">
            <span>Compared with the previous {range}-day period</span>
            <span>{lastUpdated ? "Updated " + lastUpdated : " "}</span>
          </div>
        </section>

        <section className="grid gap-5 lg:grid-cols-2">
          <article className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
            <div className="mb-6">
              <h2 className="text-lg font-semibold">Content Overview</h2>
              <p className="mt-1 text-xs text-[var(--muted)]">Published content compared with total saved content.</p>
            </div>
            {loading && !summary ? (
              <div className="h-36 animate-pulse rounded-xl bg-white/[0.035]" />
            ) : (
              <div className="space-y-6">
                <ProgressRow label="Projects" total={summary?.totalProjects} published={summary?.publishedProjects} />
                <ProgressRow label="Blog posts" total={summary?.totalPosts} published={summary?.publishedPosts} color="color-mix(in srgb, var(--accent) 72%, white)" />
                <ProgressRow label="Reviews approved" total={summary?.totalReviews} published={summary?.approvedReviews} color="color-mix(in srgb, var(--accent) 48%, var(--muted))" />
              </div>
            )}
          </article>

          <article className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
            <div className="mb-6">
              <h2 className="text-lg font-semibold">Traffic Sources</h2>
              <p className="mt-1 text-xs text-[var(--muted)]">Where visitors came from during this period.</p>
            </div>
            {loading && !data ? (
              <div className="h-36 animate-pulse rounded-xl bg-white/[0.035]" />
            ) : (
              <TrafficSourceList items={data?.trafficSources} total={summary?.pageViews || 0} />
            )}
          </article>
        </section>

        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[0_12px_35px_rgba(0,0,0,0.12)] sm:p-6">
          <div className="mb-6">
            <h2 className="text-lg font-semibold">Most Viewed Pages</h2>
            <p className="mt-1 text-xs text-[var(--muted)]">Your top public pages for the selected date range.</p>
          </div>
          {loading && !data ? (
            <div className="h-36 animate-pulse rounded-xl bg-white/[0.035]" />
          ) : (
            <PageList items={data?.topPages} />
          )}
        </section>

        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
          <h2 className="text-lg font-semibold">Quick Actions</h2>
          <p className="mt-1 text-xs text-[var(--muted)]">Manage the content behind your portfolio.</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Create blog post", href: "/admin/posts/new", icon: FileText },
              { label: "Manage blog posts", href: "/admin/posts", icon: FileText },
              { label: "Manage projects", href: "/admin/projects", icon: FolderKanban },
              { label: "Manage reviews", href: "/admin/reviews", icon: MessageSquareQuote },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => router.push(item.href)}
                  className="flex items-center gap-3 rounded-xl border border-[var(--border)] px-4 py-3 text-left text-sm font-medium transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  <Icon size={17} className="text-[var(--accent)]" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </section>

        <p className="text-center text-[11px] text-[var(--muted)]">
          Analytics are based on recorded page views and current MongoDB content. No unique-visitor estimate is shown.
        </p>
      </div>
    </main>
  );
}
