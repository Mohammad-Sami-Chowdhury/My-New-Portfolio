"use client";

import { useEffect, useMemo, useState } from "react";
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
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const RANGES = [
  { label: "7D", value: 7 },
  { label: "30D", value: 30 },
  { label: "90D", value: 90 },
  { label: "1Y", value: 365 },
];

const numberFormat = new Intl.NumberFormat("en-US");

const SOURCE_LABELS = {
  direct: "Direct",
  search: "Search engines",
  social: "Social media",
  referral: "Referral",
};

const CHART_COLORS = [
  "var(--accent)",
  "color-mix(in srgb, var(--accent) 70%, white)",
  "color-mix(in srgb, var(--accent) 45%, var(--muted))",
  "var(--muted)",
  "color-mix(in srgb, var(--accent) 32%, transparent)",
  "color-mix(in srgb, var(--accent) 22%, var(--foreground))",
];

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

        <span
          className="rounded-xl p-3 text-[var(--accent)]"
          style={{
            background: "color-mix(in srgb, var(--accent) 12%, transparent)",
          }}
        >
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

function AnalyticsTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  const title =
    typeof label === "string" && /^\d{4}-\d{2}-\d{2}$/.test(label)
      ? formatDate(label)
      : label;

  return (
    <div className="max-w-[260px] rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 shadow-xl">
      <p className="mb-1 truncate text-xs text-[var(--muted)]">{title}</p>

      <p className="text-sm font-semibold text-[var(--foreground)]">
        <span className="text-[var(--accent)]">
          {formatNumber(payload[0].value)}
        </span>{" "}
        {payload[0].name === "views" || payload[0].dataKey === "views"
          ? "views"
          : "page views"}
      </p>
    </div>
  );
}

function ChartSkeleton({ height = "h-[250px]" }) {
  return (
    <div
      className={`${height} animate-pulse rounded-xl bg-white/[0.035]`}
      aria-label="Loading chart"
    />
  );
}

function EmptyChartState({ children }) {
  return (
    <div className="flex h-[250px] items-center justify-center px-4 text-center text-sm text-[var(--muted)]">
      {children}
    </div>
  );
}

function TrafficChart({ data, loading }) {
  if (loading && !data) {
    return <ChartSkeleton />;
  }

  if (!data?.length) {
    return (
      <EmptyChartState>
        No page-view data yet. Public page visits will appear here.
      </EmptyChartState>
    );
  }

  const dateFormat =
    data.length > 100 ? { month: "short" } : { month: "short", day: "numeric" };

  return (
    <div className="h-[250px] w-full sm:h-[280px]">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 10, right: 10, left: -18, bottom: 0 }}
        >
          <defs>
            <linearGradient
              id="daily-page-views-fill"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.28} />
              <stop
                offset="95%"
                stopColor="var(--accent)"
                stopOpacity={0.015}
              />
            </linearGradient>
          </defs>

          <CartesianGrid
            vertical={false}
            stroke="var(--border)"
            strokeDasharray="4 6"
          />

          <XAxis
            dataKey="date"
            tickFormatter={(value) => formatDate(value, dateFormat)}
            tick={{ fill: "var(--muted)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            minTickGap={28}
            tickMargin={10}
          />

          <YAxis
            allowDecimals={false}
            tickFormatter={formatNumber}
            tick={{ fill: "var(--muted)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={48}
          />

          <Tooltip
            content={<AnalyticsTooltip />}
            cursor={{ stroke: "var(--border)" }}
          />

          <Area
            type="monotone"
            dataKey="views"
            name="views"
            stroke="var(--accent)"
            strokeWidth={2.5}
            fill="url(#daily-page-views-fill)"
            activeDot={{
              r: 5,
              fill: "var(--accent)",
              strokeWidth: 0,
            }}
            isAnimationActive
            animationDuration={650}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

function ProgressRow({ label, total, published, color }) {
  const safeTotal = Number(total) || 0;
  const safePublished = Number(published) || 0;

  const percentage =
    safeTotal > 0 ? Math.round((safePublished / safeTotal) * 100) : 0;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="text-[var(--foreground)]">{label}</span>

        <span className="text-[var(--muted)]">
          {formatNumber(safePublished)} / {formatNumber(safeTotal)} published
        </span>
      </div>

      <div
        className="h-2 overflow-hidden rounded-full bg-white/10"
        role="progressbar"
        aria-label={`${label} published`}
        aria-valuemin={0}
        aria-valuemax={safeTotal}
        aria-valuenow={safePublished}
      >
        <div
          className="h-full rounded-full transition-[width] duration-500"
          style={{
            width: percentage + "%",
            background: color || "var(--accent)",
          }}
        />
      </div>
    </div>
  );
}

function TrafficSourceChart({ items, loading }) {
  const chartItems = useMemo(
    () =>
      (items || [])
        .filter((item) => Number(item.views) > 0)
        .map((item) => ({
          ...item,
          label: SOURCE_LABELS[item.source] || "Other",
          views: Number(item.views) || 0,
        })),
    [items],
  );

  const totalViews = useMemo(
    () => chartItems.reduce((total, item) => total + item.views, 0),
    [chartItems],
  );

  if (loading && !items) {
    return <ChartSkeleton height="h-[290px]" />;
  }

  if (!chartItems.length || totalViews === 0) {
    return (
      <EmptyChartState>
        Traffic sources will appear after your first tracked visits.
      </EmptyChartState>
    );
  }

  return (
    <div className="grid items-center gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(130px,0.9fr)]">
      <div className="relative mx-auto h-[220px] w-full max-w-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartItems}
              dataKey="views"
              nameKey="label"
              innerRadius="65%"
              outerRadius="88%"
              paddingAngle={3}
              stroke="none"
              cornerRadius={4}
              isAnimationActive
              animationDuration={650}
            >
              {chartItems.map((item, index) => (
                <Cell
                  key={item.source}
                  fill={CHART_COLORS[index % CHART_COLORS.length]}
                />
              ))}
            </Pie>

            <Tooltip content={<AnalyticsTooltip />} />
          </PieChart>
        </ResponsiveContainer>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[11px] text-[var(--muted)]">Total views</span>

          <strong className="mt-1 text-2xl font-bold tracking-tight text-[var(--foreground)]">
            {formatNumber(totalViews)}
          </strong>
        </div>
      </div>

      <div className="space-y-3">
        {chartItems.map((item, index) => {
          const percentage = Math.round((item.views / totalViews) * 100);

          return (
            <div
              key={item.source}
              className="flex items-center justify-between gap-3"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{
                    background: CHART_COLORS[index % CHART_COLORS.length],
                  }}
                />

                <span className="truncate text-sm text-[var(--foreground)]">
                  {item.label}
                </span>
              </div>

              <div className="shrink-0 text-right">
                <p className="text-sm font-medium text-[var(--foreground)]">
                  {formatNumber(item.views)}
                </p>

                <p className="text-[11px] text-[var(--muted)]">{percentage}%</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function formatPagePath(path) {
  if (!path || path === "/") return "/ (Home)";

  return path.length > 19 ? path.slice(0, 18) + "…" : path;
}

function TopPagesChart({ items, loading }) {
  const chartData = useMemo(
    () => (items || []).filter((item) => Number(item.views) > 0),
    [items],
  );

  if (loading && !items) {
    return <ChartSkeleton height="h-[290px]" />;
  }

  if (!chartData.length) {
    return (
      <EmptyChartState>
        Your most-viewed pages will appear here.
      </EmptyChartState>
    );
  }

  const chartHeight = Math.max(230, chartData.length * 46);

  return (
    <div style={{ height: chartHeight }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          layout="vertical"
          margin={{ top: 4, right: 12, left: 4, bottom: 4 }}
          barCategoryGap="28%"
        >
          <CartesianGrid
            horizontal={false}
            stroke="var(--border)"
            strokeDasharray="4 6"
          />

          <XAxis
            type="number"
            allowDecimals={false}
            tickFormatter={formatNumber}
            tick={{ fill: "var(--muted)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />

          <YAxis
            type="category"
            dataKey="path"
            width={112}
            interval={0}
            tickFormatter={formatPagePath}
            tick={{ fill: "var(--muted)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />

          <Tooltip
            content={<AnalyticsTooltip />}
            cursor={{ fill: "var(--accent)", opacity: 0.06 }}
          />

          <Bar
            dataKey="views"
            name="views"
            fill="var(--accent)"
            radius={[0, 7, 7, 0]}
            maxBarSize={24}
            isAnimationActive
            animationDuration={650}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function formatBlogTitle(title) {
  if (!title) return "Untitled blog";
  return title.length > 25 ? title.slice(0, 24) + "…" : title;
}

function TopBlogsChart({ items, loading }) {
  const chartData = useMemo(
    () => (items || []).filter((item) => Number(item.views) > 0),
    [items],
  );

  if (loading && !items) {
    return <ChartSkeleton height="h-[290px]" />;
  }

  if (!chartData.length) {
    return (
      <EmptyChartState>
        Your most-viewed blogs will appear here.
      </EmptyChartState>
    );
  }

  const chartHeight = Math.max(230, chartData.length * 46);

  return (
    <div style={{ height: chartHeight }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          layout="vertical"
          margin={{ top: 4, right: 12, left: 4, bottom: 4 }}
          barCategoryGap="28%"
        >
          <CartesianGrid
            horizontal={false}
            stroke="var(--border)"
            strokeDasharray="4 6"
          />

          <XAxis
            type="number"
            allowDecimals={false}
            tickFormatter={formatNumber}
            tick={{ fill: "var(--muted)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />

          <YAxis
            type="category"
            dataKey="title"
            width={170}
            interval={0}
            tickFormatter={formatBlogTitle}
            tick={{ fill: "var(--muted)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />

          <Tooltip
            content={<AnalyticsTooltip />}
            cursor={{ fill: "var(--accent)", opacity: 0.06 }}
          />

          <Bar
            dataKey="views"
            name="views"
            fill="var(--accent)"
            radius={[0, 7, 7, 0]}
            maxBarSize={24}
            isAnimationActive
            animationDuration={650}
          />
        </BarChart>
      </ResponsiveContainer>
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
  const [refreshKey, setRefreshKey] = useState(0);

  // Fetch analytics whenever the selected range or refresh key changes.
  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/admin/analytics?range=" + range, {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to load dashboard analytics.",
          );
        }

        return result;
      })
      .then((result) => {
        if (controller.signal.aborted) return;

        setData(result);
        setError("");
      })
      .catch((loadError) => {
        if (loadError.name !== "AbortError" && !controller.signal.aborted) {
          setError(loadError.message || "Unable to load analytics.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [range, refreshKey]);

  const handleRefresh = () => {
    setLoading(true);
    setError("");
    setRefreshKey((previous) => previous + 1);
  };

  const handleRangeChange = (nextRange) => {
    if (nextRange === range) return;

    setLoading(true);
    setError("");
    setRange(nextRange);
  };

  const handleLogout = async () => {
    setLoggingOut(true);

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Logout failed");
      }

      router.replace("/admin/login");
      router.refresh();
    } catch (logoutError) {
      console.error(logoutError);
      setLoggingOut(false);
    }
  };

  const summary = data?.summary;
  const change = summary?.pageViewChange;

  const trend =
    change === null ? (
      <span className="text-xs text-[var(--accent)]">New activity</span>
    ) : change === undefined ? null : (
      <span
        className={
          "inline-flex items-center gap-1 text-xs " +
          (change >= 0 ? "text-[var(--accent)]" : "text-rose-400")
        }
      >
        {change >= 0 ? (
          <ArrowUpRight size={14} />
        ) : (
          <ArrowDownRight size={14} />
        )}
        {Math.abs(change)}% vs previous period
      </span>
    );

  const lastUpdated = data?.generatedAt
    ? new Date(data.generatedAt).toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      })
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
              onClick={handleRefresh}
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
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
          >
            <span>{error}</span>

            <button
              type="button"
              onClick={handleRefresh}
              className="font-semibold underline underline-offset-4"
            >
              Try again
            </button>
          </div>
        )}

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            title="Page Views"
            value={summary?.pageViews}
            detail={"Last " + range + " days"}
            icon={Eye}
            trend={trend}
          />

          <MetricCard
            title="Projects"
            value={summary?.totalProjects}
            detail={
              formatNumber(summary?.publishedProjects) +
              " published · " +
              formatNumber(summary?.draftProjects) +
              " drafts"
            }
            icon={FolderKanban}
          />

          <MetricCard
            title="Blog Posts"
            value={summary?.totalPosts}
            detail={
              formatNumber(summary?.publishedPosts) +
              " published · " +
              formatNumber(summary?.draftPosts) +
              " drafts"
            }
            icon={FileText}
          />

          <MetricCard
            title="Reviews"
            value={summary?.totalReviews}
            detail={
              formatNumber(summary?.approvedReviews) +
              " approved · " +
              formatNumber(summary?.pendingReviews) +
              " pending"
            }
            icon={MessageSquareQuote}
          />
        </section>

        <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[0_12px_35px_rgba(0,0,0,0.12)] sm:p-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <TrendingUp size={18} className="text-[var(--accent)]" />
                <h2 className="text-lg font-semibold">Website Traffic</h2>
              </div>

              <p className="mt-1 text-xs text-[var(--muted)]">
                Page views recorded across your public portfolio pages.
              </p>
            </div>

            <div
              className="flex rounded-xl border border-[var(--border)] bg-black/10 p-1"
              aria-label="Analytics date range"
            >
              {RANGES.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => handleRangeChange(item.value)}
                  aria-pressed={range === item.value}
                  className="rounded-lg px-3 py-1.5 text-xs font-semibold transition"
                  style={
                    range === item.value
                      ? {
                          background: "var(--accent)",
                          color: "#07110c",
                        }
                      : {
                          color: "var(--muted)",
                        }
                  }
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

              <p className="mt-1 text-xs text-[var(--muted)]">
                Published content compared with total saved content.
              </p>
            </div>

            {loading && !summary ? (
              <div className="h-36 animate-pulse rounded-xl bg-white/[0.035]" />
            ) : (
              <div className="space-y-6">
                <ProgressRow
                  label="Projects"
                  total={summary?.totalProjects}
                  published={summary?.publishedProjects}
                />

                <ProgressRow
                  label="Blog posts"
                  total={summary?.totalPosts}
                  published={summary?.publishedPosts}
                  color="color-mix(in srgb, var(--accent) 72%, white)"
                />

                <ProgressRow
                  label="Reviews approved"
                  total={summary?.totalReviews}
                  published={summary?.approvedReviews}
                  color="color-mix(in srgb, var(--accent) 48%, var(--muted))"
                />
              </div>
            )}
          </article>

          <article className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
            <div className="mb-3">
              <h2 className="text-lg font-semibold">Traffic Sources</h2>

              <p className="mt-1 text-xs text-[var(--muted)]">
                Where visitors came from during this period.
              </p>
            </div>

            <TrafficSourceChart
              items={data?.trafficSources}
              loading={loading && !data}
            />
          </article>
        </section>

        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[0_12px_35px_rgba(0,0,0,0.12)] sm:p-6">
          <div className="mb-3">
            <h2 className="text-lg font-semibold">Most Viewed Pages</h2>

            <p className="mt-1 text-xs text-[var(--muted)]">
              Your top public pages for the selected date range.
            </p>
          </div>

          <TopPagesChart items={data?.topPages} loading={loading && !data} />
        </section>

        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[0_12px_35px_rgba(0,0,0,0.12)] sm:p-6">
          <div className="mb-3">
            <h2 className="text-lg font-semibold">Most Viewed Blogs</h2>

            <p className="mt-1 text-xs text-[var(--muted)]">
              Your top blog posts for the selected date range.
            </p>
          </div>

          <TopBlogsChart items={data?.topBlogs} loading={loading && !data} />
        </section>

        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
          <h2 className="text-lg font-semibold">Quick Actions</h2>

          <p className="mt-1 text-xs text-[var(--muted)]">
            Manage the content behind your portfolio.
          </p>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                label: "Create blog post",
                href: "/admin/posts/new",
                icon: FileText,
              },
              {
                label: "Manage blog posts",
                href: "/admin/posts",
                icon: FileText,
              },
              {
                label: "Manage projects",
                href: "/admin/projects",
                icon: FolderKanban,
              },
              {
                label: "Manage reviews",
                href: "/admin/reviews",
                icon: MessageSquareQuote,
              },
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
          Analytics are based on recorded page views and current MongoDB
          content. No unique-visitor estimate is shown.
        </p>
      </div>
    </main>
  );
}
