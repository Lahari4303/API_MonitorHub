
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import api from "../../services/api";

function EndpointDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [endpoint, setEndpoint] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDetails = async () => {
    try {
      setLoading(true);
      setError("");

      const [endpointRes, historyRes] = await Promise.all([
        api.get(`/endpoints/${id}`),
        api.get(`/endpoints/${id}/check-results`),
      ]);

      setEndpoint(endpointRes.data.endpoint);
      setHistory(historyRes.data.getHistory);
    } catch (err) {
      const message =
        err.response?.data?.msg || "Failed to fetch endpoint details";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [id]);

  const getStatusStyle = (status) => {
    if (status === "UP") {
      return "bg-success/10 text-success";
    }

    if (status === "DOWN") {
      return "bg-danger/10 text-danger";
    }

    return "bg-pending/10 text-pending";
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-text-secondary">
        Loading endpoint details...
      </div>
    );
  }

  if (error || !endpoint) {
    return (
      <div className="py-16 text-center">
        <p className="text-danger">{error || "Endpoint not found"}</p>
        <button
          onClick={() => navigate("/endpoints")}
          className="mt-4 text-primary hover:underline"
        >
          Back to Monitors
        </button>
      </div>
    );
  }

  const getErrorMessage = (check) => {
  if (check.errorMessage) {
    return check.errorMessage;
  }

  if (check.status === "DOWN" && check.httpStatus) {
    const statusMessages = {
      400: "Bad Request",
      401: "Unauthorized",
      403: "Forbidden",
      404: "Not Found",
      408: "Request Timeout",
      429: "Too Many Requests",
      500: "Internal Server Error",
      502: "Bad Gateway",
      503: "Service Unavailable",
      504: "Gateway Timeout",
    };

    return `HTTP ${check.httpStatus} - ${
      statusMessages[check.httpStatus] || "Request Failed"
    }`;
  }

  if (check.status === "DOWN") {
    return "Request failed. Check endpoint connectivity.";
  }

  return "—";
};

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <button
          onClick={() => navigate("/endpoints")}
          className="mb-5 flex items-center gap-2 text-sm text-text-secondary hover:text-text-primary"
        >
          <ArrowLeft size={16} />
          Back to Monitors
        </button>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold">{endpoint.name}</h1>
            <p className="mt-2 break-all text-sm text-text-secondary">
              {endpoint.url}
            </p>
          </div>

          <button
            onClick={fetchDetails}
            className="flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm hover:bg-elevated-bg"
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>
      </div>

      {/* Endpoint Overview */}
      <section>
        <h2 className="mb-4 text-lg font-semibold">
          Endpoint Overview
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-xl border border-border bg-card-bg p-5">
            <p className="text-sm text-text-secondary">Current Status</p>
            <span
              className={`mt-3 inline-block rounded-full px-3 py-1 text-sm font-medium ${getStatusStyle(endpoint.currentStatus)}`}
            >
              {endpoint.currentStatus}
            </span>
          </div>

          <div className="rounded-xl border border-border bg-card-bg p-5">
            <p className="text-sm text-text-secondary">HTTP Method</p>
            <p className="mt-3 font-semibold">{endpoint.method}</p>
          </div>

          <div className="rounded-xl border border-border bg-card-bg p-5">
            <p className="text-sm text-text-secondary">Check Interval</p>
            <p className="mt-3 font-semibold">
              Every {endpoint.interval} minute(s)
            </p>
          </div>

          <div className="rounded-xl border border-border bg-card-bg p-5">
            <p className="text-sm text-text-secondary">Last Checked</p>
            <p className="mt-3 font-semibold">
              {endpoint.lastCheckedAt
                ? new Date(endpoint.lastCheckedAt).toLocaleString()
                : "Not checked yet"}
            </p>
          </div>

          <div className="rounded-xl border border-border bg-card-bg p-5">
            <p className="text-sm text-text-secondary">Monitoring</p>
            <p className="mt-3 font-semibold">
              {endpoint.isActive ? "Active" : "Inactive"}
            </p>
          </div>

          <div className="rounded-xl border border-border bg-card-bg p-5">
            <p className="text-sm text-text-secondary">Total Checks</p>
            <p className="mt-3 text-xl font-semibold">
              {history.length}
            </p>
          </div>
        </div>
      </section>

      {/* Check History */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold">Check History</h2>
          <p className="mt-1 text-sm text-text-secondary">
            Recent monitoring attempts for this endpoint.
          </p>
        </div>

        <div className="overflow-x-auto rounded-xl border border-border bg-card-bg">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="border-b border-border bg-elevated-bg text-text-secondary">
              <tr>
                <th className="px-5 py-4 font-medium">Checked At</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4 font-medium">HTTP Status</th>
                <th className="px-5 py-4 font-medium">Response Time</th>
                <th className="px-5 py-4 font-medium">Error</th>
              </tr>
            </thead>

            <tbody>
              {history.length === 0 ? (
                <tr>
                  <td
                    colSpan="5"
                    className="px-5 py-10 text-center text-text-secondary"
                  >
                    No check history available yet.
                  </td>
                </tr>
              ) : (
                history.map((check) => (
                  <tr
                    key={check._id}
                    className="border-b border-border last:border-0"
                  >
                    <td className="whitespace-nowrap px-5 py-4">
                      {new Date(check.checkedAt).toLocaleString()}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(check.status)}`}
                      >
                        {check.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      {check.httpStatus ?? "—"}
                    </td>

                    <td className="px-5 py-4">
                      {check.responseTime != null
                        ? `${check.responseTime} ms`
                        : "—"}
                    </td>

                    <td className="max-w-[220px] truncate px-5 py-4 text-text-secondary">
                      {getErrorMessage(check)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default EndpointDetails;
