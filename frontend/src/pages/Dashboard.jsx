import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import {
  Activity,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Gauge,
} from "lucide-react";
import {
  ResponsiveContainer,
  PieChart,
  LineChart,
  Pie,
  Cell,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

const formatResponseTime = (time) => {
  if (time == null) return "—";

  return time >= 1000
    ? `${(time / 1000).toFixed(2)} s`
    : `${Math.round(time)} ms`;
};

function StatCard({ title, value, description, icon: Icon, color }) {
  return (
    <div className="w-full min-w-0 rounded-xl border border-border bg-card-bg p-3 sm:p-5">
      <div className="flex min-w-0 items-start justify-between gap-2">
        <p className="min-w-0 break-words text-xs text-text-secondary sm:text-sm">
          {title}
        </p>

        <div className={`shrink-0 rounded-lg p-1.5 sm:p-2 ${color}`}>
          <Icon size={18} />
        </div>
      </div>

      <h2 className="mt-3 break-words text-2xl font-bold leading-tight text-text-primary sm:mt-4 sm:text-3xl">
        {value}
      </h2>

      <p className="mt-2 break-words text-xs text-text-secondary">
        {description}
      </p>
    </div>
  );
}

function Dashboard() {
    const navigate = useNavigate();
  const [dashboard, setDashboard] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [responseHistory, setResponseHistory] = useState([]); // for recharts
  const [historyLoading, setHistoryLoading] = useState(true);
  const [recentActivity, setRecentActivity] = useState([]); // for recent activities
  const [activityLoading, setActivityLoading] = useState(true);

  const fetchResponseHistory = async () => {
    try {
      setHistoryLoading(true);

      const response = await api.get("/dashboard/response-time-history");

      setResponseHistory(response.data.responseTimeHistory);
    } catch (error) {
      console.error("Failed to fetch response history:", error);
    } finally {
      setHistoryLoading(false);
    }
  };

  const fetchRecentActivity = async () => {
    try {
      setActivityLoading(true);

      const response = await api.get("/dashboard/recent-activity");

      setRecentActivity(response.data.recentActivity);
    } catch (error) {
      console.error("Failed to fetch recent activity:", error);
    } finally {
      setActivityLoading(false);
    }
  };

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const [dashboardRes, metricsRes] = await Promise.all([
          api.get("/dashboard"),
          api.get("/dashboard/metrix"),
        ]);

        setDashboard(dashboardRes.data.dashboardDetails);
        setMetrics(metricsRes.data.performanceMetrix);
      } catch (err) {
        setError(err.response?.data?.msg || "Unable to load dashboard data");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
    fetchResponseHistory();
    fetchRecentActivity();
  }, []);

  if (loading) {
    return (
      <div className="py-20 text-center text-text-secondary">
        Loading dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-danger/30 bg-card-bg p-6 text-danger">
        {error}
      </div>
    );
  }

  const cards = [
    {
      title: "Total Monitors",
      value: dashboard.totalEndpoints,
      description: "Registered API endpoints",
      icon: Activity,
      color: "bg-primary/10 text-primary",
    },
    {
      title: "Operational",
      value: dashboard.upEndpoints,
      description: "Currently responding",
      icon: CheckCircle2,
      color: "bg-success/10 text-success",
    },
    {
      title: "Down",
      value: dashboard.downEndpoints,
      description: "Currently failing",
      icon: XCircle,
      color: "bg-danger/10 text-danger",
    },
    {
      title: "Open Incidents",
      value: dashboard.openIncidents,
      description: "Require attention",
      icon: AlertTriangle,
      color: "bg-warning/10 text-warning",
    },
    {
      title: "Uptime",
      value: `${metrics.uptimePercent}%`,
      description: "Last 24 hours",
      icon: Gauge,
      color: "bg-success/10 text-success",
    },
    {
      title: "Avg. Response",
      value: `${metrics.avgResponse} ms`,
      description: "Last 24 hours",
      icon: Clock,
      color: "bg-primary/10 text-primary",
    },
  ];

  const chartData = responseHistory.map((item) => ({
    // for charts
    time: new Date(item.timestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }),
    responseTime: item.avgResponseTime,
  }));

  const statusData = [
    { name: "UP", value: dashboard?.upEndpoints || 0, color: "#22C55E" },
    { name: "DOWN", value: dashboard?.downEndpoints || 0, color: "#EF4444" },
    {
      name: "PENDING",
      value: Math.max(
        0,
        (dashboard?.totalEndpoints || 0) -
          (dashboard?.upEndpoints || 0) -
          (dashboard?.downEndpoints || 0),
      ),
      color: "#64748B",
    },
  ];

  const hasMonitorData = statusData.some((item) => item.value > 0);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Dashboard</h1>
        <p className="mt-1 text-text-secondary">
          Monitor the health and performance of your APIs.
        </p>
      </div>

      <div className="grid w-full min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
        {cards.map((card) => (
          <StatCard key={card.title} {...card} />
        ))}
      </div>

      <div className="rounded-xl border border-border bg-card-bg p-5">
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-text-primary">
            Response Time
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            Average response time over the last 24 hours
          </p>
        </div>

        {historyLoading ? (
          <div className="flex h-[300px] items-center justify-center">
            <p className="text-text-secondary">Loading performance data...</p>
          </div>
        ) : chartData.length === 0 ? (
          <div className="flex h-[300px] items-center justify-center">
            <p className="text-text-secondary">
              No monitoring data available for the last 24 hours.
            </p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart
              data={chartData}
              margin={{ top: 10, right: 20, left: 0, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />

              <XAxis
                dataKey="time"
                stroke="var(--text-secondary)"
                tick={{ fontSize: 12 }}
              />

              <YAxis
                stroke="var(--text-secondary)"
                tick={{ fontSize: 12 }}
                unit=" ms"
                domain={[0, "auto"]}
              />

              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--card-bg)",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                  color: "var(--text-primary)",
                }}
                formatter={(value) => [
                  `${Number(value).toFixed(2)} ms`,
                  "Response Time",
                ]}
              />

              <Line
                type="monotone"
                dataKey="responseTime"
                stroke="#818CF8"
                strokeWidth={2.5}
                dot={{ r: 4, fill: "#818CF8" }}
                activeDot={{ r: 6 }}
                connectNulls={false}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="mt-6 rounded-xl border border-border bg-card-bg p-5">
        <h2 className="text-lg font-semibold text-text-primary">
          Monitor Status Distribution
        </h2>
        <p className="mt-1 text-sm text-text-secondary">
          Current status of all your monitored endpoints
        </p>

        {loading ? (
          <div className="flex h-[250px] items-center justify-center text-text-secondary">
            Loading monitor distribution...
          </div>
        ) : !hasMonitorData ? (
          <div className="flex h-[250px] items-center justify-center text-text-secondary">
            No monitors added yet.
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 sm:flex-row">
            <div className="h-[250px] w-full sm:w-1/2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={95}
                    paddingAngle={4}
                  >
                    {statusData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>

                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--card-bg)",
                      border: "1px solid var(--border)",
                      borderRadius: "8px",
                      color: "var(--text-primary)",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="w-full space-y-4 sm:w-1/2">
              {statusData.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-sm text-text-secondary">
                      {item.name}
                    </span>
                  </div>

                  <span className="font-semibold text-text-primary">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="mt-6 rounded-xl border border-border bg-card-bg p-5">
        <div className="mb-5 flex items-center justify-between">
  <div>
    <h2 className="text-lg font-semibold text-text-primary">
      Recent Activity
    </h2>
    <p className="mt-1 text-sm text-text-secondary">
      Latest monitoring checks across your endpoints
    </p>
  </div>

  <button
    onClick={() => navigate("/endpoints")}
    className="text-sm font-medium text-primary hover:text-primary-hover"
  >
    View All →
  </button>
</div>

        {activityLoading ? (
          <p className="py-10 text-center text-text-secondary">
            Loading recent activity...
          </p>
        ) : recentActivity.length === 0 ? (
          <p className="py-10 text-center text-text-secondary">
            No recent monitoring activity available.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead>
                <tr className="border-b border-border text-sm text-text-secondary">
                  <th className="pb-3 font-medium">Monitor</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium">Response Time</th>
                  <th className="pb-3 font-medium">HTTP Status</th>
                  <th className="pb-3 font-medium">Checked At</th>
                </tr>
              </thead>

              <tbody>
                {recentActivity.map((activity, index) => (
                  <tr
                    key={`${activity.endpointId}-${activity.checkedAt}-${index}`}
                    className="border-b border-border last:border-0"
                  >
                    <td className="py-4">
  <button
    onClick={() => navigate(`/endpoints/${activity.endpointId}`)}
    className="font-medium text-primary transition hover:text-primary-hover"
  >
    {activity.monitorName}
  </button>
</td>

                    <td className="py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          activity.status === "UP"
                            ? "bg-success/10 text-success"
                            : "bg-danger/10 text-danger"
                        }`}
                      >
                        {activity.status}
                      </span>
                    </td>

                    <td className="py-4 text-text-secondary">
                      {formatResponseTime(activity.responseTime)}
                    </td>

                    <td className="py-4 text-text-secondary">
                      {activity.httpStatus ?? "—"}
                    </td>

                    <td className="py-4 text-text-secondary">
                      {new Date(activity.checkedAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
