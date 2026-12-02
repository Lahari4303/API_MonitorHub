
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  ExternalLink,
  Clock,
  RefreshCw,
  Pencil,
  Trash2,
  X,
  Save,
} from "lucide-react";
import { toast } from "sonner";
import api from "../../services/api";

function StatusBadge({ status }) {
  const styles = {
    UP: "bg-success/10 text-success",
    DOWN: "bg-danger/10 text-danger",
    PENDING: "bg-pending/10 text-pending",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
        styles[status] || styles.PENDING
      }`}
    >
      {status}
    </span>
  );
}

function Endpoints() {
  const [endpoints, setEndpoints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [editingEndpoint, setEditingEndpoint] = useState(null);
  const [editForm, setEditForm] = useState({
    name: "",
    url: "",
    interval: 5,
  });

  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const navigate = useNavigate();

  const fetchEndpoints = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get("/endpoints");
      setEndpoints(response.data.usersEndpoint);
    } catch (err) {
      setError(
        err.response?.data?.msg || "Unable to fetch monitors"
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchEndpoints();
  }, []);

  // Open edit dialog
  const handleEdit = (endpoint) => {
    setEditingEndpoint(endpoint);

    setEditForm({
      name: endpoint.name,
      url: endpoint.url,
      interval: endpoint.interval,
    });
  };

  // Handle edit form inputs
  const handleEditChange = (e) => {
    const { name, value } = e.target;

    setEditForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Save updated monitor
  const handleUpdate = async (e) => {
    e.preventDefault();

    if (!editForm.name.trim() || !editForm.url.trim()) {
      toast.error("Name and URL are required.");
      return;
    }

    try {
      setSaving(true);

      const response = await api.put(
        `/endpoints/${editingEndpoint._id}`,
        {
          name: editForm.name.trim(),
          url: editForm.url.trim(),
          interval: Number(editForm.interval),
        }
      );

      toast.success(
        response.data.msg || "Monitor updated successfully."
      );

      setEditingEndpoint(null);
      await fetchEndpoints(true);
    } catch (err) {
      toast.error(
        err.response?.data?.msg || "Unable to update monitor."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete monitor
  const handleDelete = async () => {
    try {
      setDeletingId(deleteTarget._id);

      const response = await api.delete(
        `/endpoints/${deleteTarget._id}`
      );

      setEndpoints((prev) =>
        prev.filter((endpoint) => endpoint._id !== deleteTarget._id)
      );

      toast.success(
        response.data.msg || "Monitor deleted successfully."
      );

      setDeleteTarget(null);
    } catch (err) {
      toast.error(
        err.response?.data?.msg || "Unable to delete monitor."
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">
            Monitors
          </h1>
          <p className="mt-1 text-text-secondary">
            Manage and monitor your API endpoints.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => fetchEndpoints(true)}
            disabled={refreshing || loading}
            className="flex items-center justify-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium hover:bg-elevated-bg disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            onClick={() => navigate("/endpoints/new")}
            className="flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 font-medium text-white hover:bg-primary-hover"
          >
            <Plus size={18} />
            Add Endpoint
          </button>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="py-16 text-center text-text-secondary">
          <RefreshCw
            className="mx-auto mb-3 animate-spin"
            size={22}
          />
          Loading monitors...
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="rounded-xl border border-danger/30 bg-card-bg p-5 text-danger">
          {error}
          <button
            onClick={() => fetchEndpoints()}
            className="ml-3 underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && endpoints.length === 0 && (
        <div className="rounded-xl border border-border bg-card-bg py-16 text-center">
          <h2 className="text-lg font-semibold text-text-primary">
            No monitors yet
          </h2>
          <p className="mt-2 text-sm text-text-secondary">
            Add your first API endpoint to start monitoring.
          </p>
          <button
            onClick={() => navigate("/endpoints/new")}
            className="mt-5 rounded-lg bg-primary px-4 py-2.5 font-medium text-white hover:bg-primary-hover"
          >
            Add your first monitor
          </button>
        </div>
      )}

      {/* Monitors Table */}
      {!loading && !error && endpoints.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-border bg-card-bg">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left">
              <thead className="border-b border-border bg-elevated-bg">
                <tr className="text-xs uppercase tracking-wide text-text-secondary">
                  <th className="px-5 py-4 font-medium">Monitor</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                  <th className="px-5 py-4 font-medium">Method</th>
                  <th className="px-5 py-4 font-medium">Interval</th>
                  <th className="px-5 py-4 font-medium">Last Checked</th>
                  <th className="px-5 py-4 text-right font-medium">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border">
                {endpoints.map((endpoint) => (
                  <tr
                    key={endpoint._id}
                    className="transition-colors hover:bg-elevated-bg/50"
                  >
                    <td className="px-5 py-4">
                      <p className="font-medium text-text-primary">
                        {endpoint.name}
                      </p>

                      <a
                        href={endpoint.url}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1 inline-flex max-w-[280px] items-center gap-1 truncate text-xs text-text-secondary hover:text-primary"
                      >
                        {endpoint.url}
                        <ExternalLink size={12} />
                      </a>
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={endpoint.currentStatus} />
                    </td>

                    <td className="px-5 py-4 text-sm text-text-secondary">
                      {endpoint.method}
                    </td>

                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-1 text-sm text-text-secondary">
                        <Clock size={14} />
                        Every {endpoint.interval} min
                      </span>
                    </td>

                    <td className="px-5 py-4 text-sm text-text-secondary">
                      {endpoint.lastCheckedAt
                        ? new Date(endpoint.lastCheckedAt).toLocaleString()
                        : "Not checked yet"}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-3">
                        <button
                          onClick={() =>
                            navigate(`/endpoints/${endpoint._id}`)
                          }
                          className="text-sm font-medium text-primary hover:underline"
                        >
                          Details
                        </button>

                        <button
                          onClick={() => handleEdit(endpoint)}
                          title="Edit monitor"
                          className="rounded-lg p-2 text-text-secondary transition hover:bg-elevated-bg hover:text-primary"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => setDeleteTarget(endpoint)}
                          title="Delete monitor"
                          className="rounded-lg p-2 text-text-secondary transition hover:bg-danger/10 hover:text-danger"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingEndpoint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-border bg-card-bg shadow-2xl">
            <div className="flex items-center justify-between border-b border-border p-5">
              <div>
                <h2 className="text-lg font-semibold">
                  Edit Monitor
                </h2>
                <p className="mt-1 text-sm text-text-secondary">
                  Update your endpoint configuration.
                </p>
              </div>

              <button
                onClick={() => setEditingEndpoint(null)}
                disabled={saving}
                className="rounded-lg p-2 text-text-secondary hover:bg-elevated-bg"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="space-y-5 p-5">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Monitor Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={editForm.name}
                  onChange={handleEditChange}
                  required
                  disabled={saving}
                  className="w-full rounded-lg border border-border bg-elevated-bg px-4 py-3 text-sm outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Endpoint URL
                </label>
                <input
                  type="url"
                  name="url"
                  value={editForm.url}
                  onChange={handleEditChange}
                  required
                  disabled={saving}
                  className="w-full rounded-lg border border-border bg-elevated-bg px-4 py-3 text-sm outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Check Interval
                </label>
                <select
                  name="interval"
                  value={editForm.interval}
                  onChange={handleEditChange}
                  disabled={saving}
                  className="w-full rounded-lg border border-border bg-elevated-bg px-4 py-3 text-sm outline-none focus:border-primary"
                >
                  {[1, 5, 10, 15, 30, 60].map((value) => (
                    <option key={value} value={value}>
                      Every {value} minute{value > 1 ? "s" : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-3 border-t border-border pt-5">
                <button
                  type="button"
                  onClick={() => setEditingEndpoint(null)}
                  disabled={saving}
                  className="rounded-lg border border-border px-4 py-2.5 text-sm font-medium hover:bg-elevated-bg disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-60"
                >
                  <Save size={16} />
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card-bg p-6 shadow-2xl">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-danger/10 text-danger">
              <Trash2 size={22} />
            </div>

            <h2 className="mt-4 text-lg font-semibold">
              Delete monitor?
            </h2>

            <p className="mt-2 text-sm leading-6 text-text-secondary">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-text-primary">
                {deleteTarget.name}
              </span>
              ? Its associated check history and incidents will also be
              deleted. This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                disabled={deletingId !== null}
                className="rounded-lg border border-border px-4 py-2.5 text-sm font-medium hover:bg-elevated-bg disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                disabled={deletingId !== null}
                className="rounded-lg bg-danger px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
              >
                {deletingId ? "Deleting..." : "Delete Monitor"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Endpoints;
