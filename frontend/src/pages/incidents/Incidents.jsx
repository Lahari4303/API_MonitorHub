
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import api from "../../services/api";

function Incidents() {
  const [incidents, setIncidents] = useState([]);
  const [endpoints, setEndpoints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchIncidents = async () => {
    try {
      setLoading(true);
      setError("");

      const [incidentRes, endpointRes] = await Promise.all([
        api.get("/incidents"),
        api.get("/endpoints"),
      ]);

      setIncidents(incidentRes.data.incidents);
      setEndpoints(endpointRes.data.usersEndpoint);
    } catch (err) {
      const message =
        err.response?.data?.msg || "Failed to fetch incidents";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIncidents();
  }, []);

  const getEndpointName = (endpointId) => {
    const endpoint = endpoints.find(
      (item) => item._id === endpointId
    );

    return endpoint?.name || "Unknown Endpoint";
  };

  const formatDuration = (startedAt, resolvedAt) => {
    const start = new Date(startedAt).getTime();
    const end = resolvedAt
      ? new Date(resolvedAt).getTime()
      : Date.now();

    const totalSeconds = Math.max(0, Math.floor((end - start) / 1000));

    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    if (minutes > 0) return `${minutes}m ${seconds}s`;

    return `${seconds}s`;
  };

  const openCount = incidents.filter(
    (incident) => incident.status === "OPEN"
  ).length;

  const resolvedCount = incidents.filter(
    (incident) => incident.status === "RESOLVED"
  ).length;

  const getStatusStyle = (status) => {
    return status === "OPEN"
      ? "bg-danger/10 text-danger"
      : "bg-success/10 text-success";
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-text-secondary">
        Loading incidents...
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-16 text-center">
        <p className="text-danger">{error}</p>
        <button
          onClick={fetchIncidents}
          className="mt-4 text-primary hover:underline"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Incidents</h1>
          <p className="mt-2 text-sm text-text-secondary">
            Track service outages and recovery history.
          </p>
        </div>

        <button
          onClick={fetchIncidents}
          className="flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm hover:bg-elevated-bg"
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-card-bg p-5">
          <p className="text-sm text-text-secondary">Total Incidents</p>
          <p className="mt-3 text-2xl font-semibold">
            {incidents.length}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card-bg p-5">
          <p className="text-sm text-text-secondary">Open Incidents</p>
          <p className="mt-3 text-2xl font-semibold text-danger">
            {openCount}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card-bg p-5">
          <p className="text-sm text-text-secondary">Resolved Incidents</p>
          <p className="mt-3 text-2xl font-semibold text-success">
            {resolvedCount}
          </p>
        </div>
      </div>

      {/* Incidents Table */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold">Incident History</h2>
          <p className="mt-1 text-sm text-text-secondary">
            All detected outages for your endpoints.
          </p>
        </div>

        <div className="overflow-x-auto rounded-xl border border-border bg-card-bg">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="border-b border-border bg-elevated-bg text-text-secondary">
              <tr>
                <th className="px-5 py-4 font-medium">Endpoint</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4 font-medium">Failure Reason</th>
                <th className="px-5 py-4 font-medium">Started At</th>
                <th className="px-5 py-4 font-medium">Resolved At</th>
                <th className="px-5 py-4 font-medium">Duration</th>
              </tr>
            </thead>

            <tbody>
              {incidents.length === 0 ? (
                <tr>
                  <td
                    colSpan="6"
                    className="px-5 py-12 text-center"
                  >
                    <AlertCircle
                      size={28}
                      className="mx-auto mb-3 text-text-secondary"
                    />
                    <p className="font-medium">No incidents detected</p>
                    <p className="mt-1 text-text-secondary">
                      Your endpoints have no recorded incidents.
                    </p>
                  </td>
                </tr>
              ) : (
                incidents.map((incident) => (
                  <tr
                    key={incident._id}
                    className="border-b border-border last:border-0"
                  >
                    <td className="px-5 py-4">
                      <p className="font-medium">
                        {getEndpointName(incident.endpointId)}
                      </p>
                      <Link
                        to={`/endpoints/${incident.endpointId}`}
                        className="mt-1 inline-block text-xs text-primary hover:underline"
                      >
                        View Endpoint
                      </Link>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(incident.status)}`}
                      >
                        {incident.status}
                      </span>
                    </td>

                    <td className="max-w-[240px] px-5 py-4 text-text-secondary">
                      {incident.failureReason || "Not available"}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      {new Date(incident.startedAt).toLocaleString()}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      {incident.resolvedAt
                        ? new Date(incident.resolvedAt).toLocaleString()
                        : "—"}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      {formatDuration(
                        incident.startedAt,
                        incident.resolvedAt
                      )}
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

export default Incidents;
