
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Plus } from "lucide-react";
import { toast } from "sonner";
import api from "../../services/api";

function AddEndpoint() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    url: "",
    interval: "5",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      await api.post("/endpoints", {
        name: formData.name.trim(),
        url: formData.url.trim(),
        interval: Number(formData.interval),
      });

      toast.success("Endpoint added successfully!");
      navigate("/endpoints");
    } catch (error) {
      toast.error(
        error.response?.data?.msg || "Failed to add endpoint"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <button
        onClick={() => navigate("/endpoints")}
        className="mb-6 flex items-center gap-2 text-sm text-text-secondary hover:text-text-primary"
      >
        <ArrowLeft size={16} />
        Back to Monitors
      </button>

      <div className="mb-8">
        <h1 className="text-2xl font-semibold">Add Endpoint</h1>
        <p className="mt-2 text-sm text-text-secondary">
          Add an API URL to start monitoring its availability and performance.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-xl border border-border bg-card-bg p-6"
      >
        <div>
          <label className="mb-2 block text-sm font-medium">
            Endpoint Name
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="My Portfolio API"
            required
            className="w-full rounded-lg border border-border bg-elevated-bg px-4 py-3 outline-none focus:border-primary"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            Endpoint URL
          </label>
          <input
            type="url"
            name="url"
            value={formData.url}
            onChange={handleChange}
            placeholder="https://api.example.com/health"
            required
            className="w-full rounded-lg border border-border bg-elevated-bg px-4 py-3 outline-none focus:border-primary"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            Check Interval
          </label>
          <select
            name="interval"
            value={formData.interval}
            onChange={handleChange}
            className="w-full rounded-lg border border-border bg-elevated-bg px-4 py-3 outline-none focus:border-primary"
          >
            {[1, 5, 10, 15, 30, 60].map((minutes) => (
              <option key={minutes} value={minutes}>
                Every {minutes} minute{minutes > 1 ? "s" : ""}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            HTTP Method
          </label>
          <div className="rounded-lg border border-border bg-elevated-bg px-4 py-3">
            <span className="font-medium text-success">GET</span>
            <span className="ml-2 text-xs text-text-secondary">
              Currently supported
            </span>
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t border-border pt-5">
          <button
            type="button"
            onClick={() => navigate("/endpoints")}
            className="rounded-lg border border-border px-5 py-2.5 text-sm hover:bg-elevated-bg"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white hover:bg-primary-hover disabled:opacity-60"
          >
            <Plus size={16} />
            {loading ? "Adding..." : "Add Endpoint"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddEndpoint;
