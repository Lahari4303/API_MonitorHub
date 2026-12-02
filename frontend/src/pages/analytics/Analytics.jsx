import { useEffect, useState } from "react";
import {
  Activity,
  Clock3,
  RefreshCw,
  TrendingUp,
  BarChart3,
  CalendarDays,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { toast } from "sonner";
import api from "../../services/api";

function Analytics() {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);

  const fetchAnalytics = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const [metricsResponse, historyResponse] = await Promise.all([
        api.get("/dashboard/metrix"),
        api.get("/dashboard/historical-performance"),
      ]);

      setMetrics(metricsResponse.data.performanceMetrix);
      setHistory(historyResponse.data.historicalPerformance);
    } catch (err) {
      const message = err.response?.data?.msg || "Unable to load analytics.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const formatUptime = (value) => `${Number(value || 0).toFixed(2)}%`;

  const formatResponseTime = (value) => `${Math.round(Number(value || 0))} ms`;

  const analyticsCards = [
    {
      title: "24-Hour Uptime",
      value: formatUptime(metrics?.uptimePercent),
      description: "Successful checks in the last 24 hours",
      icon: Activity,
      iconStyle: "text-success bg-success/10",
    },
    {
      title: "24-Hour Avg. Response",
      value: formatResponseTime(metrics?.avgResponse),
      description: "Average response time of successful checks",
      icon: Clock3,
      iconStyle: "text-primary bg-primary/10",
    },
    {
      title: "30-Day Uptime",
      value: formatUptime(metrics?.uptimePercent30Days),
      description: "Successful checks in the last 30 days",
      icon: TrendingUp,
      iconStyle: "text-success bg-success/10",
    },
    {
      title: "30-Day Avg. Response",
      value: formatResponseTime(metrics?.avgResponse30Days),
      description: "Average response time of successful checks",
      icon: Clock3,
      iconStyle: "text-primary bg-primary/10",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
          <p className="mt-1 text-sm text-text-secondary">
            Monitor uptime and response-time performance across different
            periods.
          </p>
        </div>

        <button
          onClick={() => fetchAnalytics(true)}
          disabled={refreshing || loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium transition hover:bg-elevated-bg disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Reporting period */}
      <div className="flex items-center gap-3 rounded-xl border border-border bg-card-bg p-4">
        <div className="rounded-lg bg-primary/10 p-2.5 text-primary">
          <CalendarDays size={20} />
        </div>

        <div>
          <p className="text-sm font-semibold">Performance Overview</p>
          <p className="mt-0.5 text-xs text-text-secondary">
            Compare your recent 24-hour performance with the last 30 days.
          </p>
        </div>
      </div>

      {/* Error state */}
      {error && !metrics && (
        <div className="rounded-xl border border-danger/30 bg-danger/5 p-6 text-center">
          <p className="font-medium text-danger">{error}</p>
          <button
            onClick={() => fetchAnalytics()}
            className="mt-3 text-sm font-semibold text-primary hover:underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Loading state */}
      {loading && (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-36 animate-pulse rounded-xl border border-border bg-card-bg"
            />
          ))}
        </div>
      )}

      {/* Metrics */}
      {!loading && metrics && (
        <>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {analyticsCards.map((card) => {
              const Icon = card.icon;

              return (
                <div
                  key={card.title}
                  className="rounded-xl border border-border bg-card-bg p-5 transition hover:border-primary/40"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-text-secondary">
                        {card.title}
                      </p>

                      <h2 className="mt-3 text-3xl font-bold tracking-tight">
                        {card.value}
                      </h2>
                    </div>

                    <div className={`rounded-lg p-3 ${card.iconStyle}`}>
                      <Icon size={21} />
                    </div>
                  </div>

                  <p className="mt-4 text-xs text-text-secondary">
                    {card.description}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Performance trends */}

          <section className="space-y-5">
            <div>
              <h2 className="text-lg font-semibold">Performance Trends</h2>
              <p className="mt-1 text-sm text-text-secondary">
                Daily uptime and response-time history over the last 30 days.
              </p>
            </div>

            {history.length === 0 ? (
              <div className="flex min-h-64 items-center justify-center rounded-xl border border-border bg-card-bg p-6 text-center">
                <div>
                  <BarChart3
                    size={32}
                    className="mx-auto text-text-secondary"
                  />
                  <h3 className="mt-3 font-semibold">No historical data yet</h3>
                  <p className="mt-2 text-sm text-text-secondary">
                    Historical charts will appear once your monitors have
                    recorded checks.
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid min-w-0 gap-5 xl:grid-cols-2">
                {/* Uptime Chart */}
                <div className="min-w-0 rounded-xl border border-border bg-card-bg p-5">
                  <h3 className="font-semibold">Daily Uptime</h3>
                  <p className="mt-1 text-xs text-text-secondary">
                    Percentage of successful checks per day
                  </p>

                  <div className="mt-5 h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={history}>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="var(--border)"
                        />
                        <XAxis
                          dataKey="timestamp"
                          tickFormatter={(value) =>
                            new Date(value).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                            })
                          }
                          stroke="var(--text-secondary)"
                          tick={{ fontSize: 11 }}
                        />
                        <YAxis
                          domain={[0, 100]}
                          unit="%"
                          stroke="var(--text-secondary)"
                          tick={{ fontSize: 11 }}
                        />
                        <Tooltip
                          labelFormatter={(value) =>
                            new Date(value).toLocaleDateString("en-IN")
                          }
                          formatter={(value) => [
                            `${Number(value).toFixed(2)}%`,
                            "Uptime",
                          ]}
                          contentStyle={{
                            backgroundColor: "var(--card-bg)",
                            border: "1px solid var(--border)",
                            borderRadius: "8px",
                          }}
                        />
                        <Line
                          type="monotone"
                          dataKey="uptimePercent"
                          name="Uptime"
                          stroke="#22C55E"
                          strokeWidth={2}
                          dot={{ r: 3 }}
                          activeDot={{ r: 5 }}
                          connectNulls={false}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Response Time Chart */}
                <div className="min-w-0 rounded-xl border border-border bg-card-bg p-5">
                  <h3 className="font-semibold">Average Response Time</h3>
                  <p className="mt-1 text-xs text-text-secondary">
                    Daily average response time of successful checks
                  </p>

                  <div className="mt-5 h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={history}>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="var(--border)"
                        />
                        <XAxis
                          dataKey="timestamp"
                          tickFormatter={(value) =>
                            new Date(value).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                            })
                          }
                          stroke="var(--text-secondary)"
                          tick={{ fontSize: 11 }}
                        />
                        <YAxis
                          unit=" ms"
                          stroke="var(--text-secondary)"
                          tick={{ fontSize: 11 }}
                        />
                        <Tooltip
                          labelFormatter={(value) =>
                            new Date(value).toLocaleDateString("en-IN")
                          }
                          formatter={(value) => [
                            `${Math.round(Number(value))} ms`,
                            "Avg. Response",
                          ]}
                          contentStyle={{
                            backgroundColor: "var(--card-bg)",
                            border: "1px solid var(--border)",
                            borderRadius: "8px",
                          }}
                        />
                        <Line
                          type="monotone"
                          dataKey="avgResponseTime"
                          name="Avg. Response"
                          stroke="#6366F1"
                          strokeWidth={2}
                          dot={{ r: 3 }}
                          activeDot={{ r: 5 }}
                          connectNulls={false}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default Analytics;
