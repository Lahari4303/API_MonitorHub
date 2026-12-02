
import { useState } from "react";
import {
  UserRound,
  Mail,
  Pencil,
  Save,
  X,
  Palette,
  Moon,
  Sun,
  ShieldCheck,
  CheckCircle2,
  LockKeyhole,
} from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";

function Settings() {
  const { user, updateProfile } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
  });

  const handleEdit = () => {
    setFormData({
      name: user?.name || "",
      email: user?.email || "",
    });

    setIsEditing(true);
  };

  const handleCancel = () => {
    setFormData({
      name: user?.name || "",
      email: user?.email || "",
    });

    setIsEditing(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.email.trim()) {
      toast.error("Name and email are required.");
      return;
    }

    try {
      setSaving(true);

      const response = await updateProfile(
        formData.name.trim(),
        formData.email.trim()
      );

      setIsEditing(false);
      toast.success(
        response.msg || "Profile updated successfully."
      );
    } catch (error) {
      toast.error(
        error.response?.data?.msg || "Unable to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const isDark = theme === "dark";

  return (
    <div className="mx-auto max-w-5xl space-y-8">

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Settings
        </h1>
        <p className="mt-2 text-sm text-text-secondary">
          Manage your profile and customize your workspace.
        </p>
      </div>

      {/* Profile */}
      <section className="overflow-hidden rounded-2xl border border-border bg-card-bg">

        <div className="flex flex-col justify-between gap-4 border-b border-border px-6 py-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold">
              Personal Information
            </h2>
            <p className="mt-1 text-sm text-text-secondary">
              Update your account details.
            </p>
          </div>

          {!isEditing && (
            <button
              onClick={handleEdit}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium transition hover:bg-elevated-bg"
            >
              <Pencil size={15} />
              Edit Profile
            </button>
          )}
        </div>

        <div className="p-6">

          {/* User identity */}
          <div className="mb-7 flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-2xl font-bold text-primary">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>

            <div className="min-w-0">
              <h3 className="truncate text-lg font-semibold">
                {user?.name || "User"}
              </h3>
              <p className="mt-1 truncate text-sm text-text-secondary">
                {user?.email}
              </p>
              <span className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-success">
                <CheckCircle2 size={13} />
                Account active
              </span>
            </div>
          </div>

          <form onSubmit={handleSave}>
            <div className="grid gap-5 sm:grid-cols-2">

              {/* Name */}
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-medium"
                >
                  Full Name
                </label>

                <div className="relative">
                  <UserRound
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
                  />

                  <input
                    id="name"
                    name="name"
                    type="text"
                    value={isEditing ? formData.name : user?.name || ""}
                    onChange={handleChange}
                    disabled={!isEditing || saving}
                    required
                    className="w-full rounded-lg border border-border bg-elevated-bg py-3 pl-10 pr-4 text-sm outline-none transition focus:border-primary disabled:cursor-default disabled:opacity-80"
                    placeholder="Enter your name"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium"
                >
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
                  />

                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={isEditing ? formData.email : user?.email || ""}
                    onChange={handleChange}
                    disabled={!isEditing || saving}
                    required
                    className="w-full rounded-lg border border-border bg-elevated-bg py-3 pl-10 pr-4 text-sm outline-none transition focus:border-primary disabled:cursor-default disabled:opacity-80"
                    placeholder="Enter your email"
                  />
                </div>
              </div>
            </div>

            {isEditing && (
              <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-border pt-5">
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium transition hover:bg-elevated-bg disabled:opacity-50"
                >
                  <X size={16} />
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Save size={16} />
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            )}
          </form>
        </div>
      </section>

      {/* Appearance */}
      <section className="rounded-2xl border border-border bg-card-bg p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-primary/10 p-3 text-primary">
            <Palette size={20} />
          </div>

          <div>
            <h2 className="font-semibold">Appearance</h2>
            <p className="mt-1 text-sm text-text-secondary">
              Choose how your workspace looks.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">

          <button
            type="button"
            onClick={() => {
              if (!isDark) toggleTheme();
            }}
            className={`flex items-center justify-between rounded-xl border p-4 text-left transition ${
              isDark
                ? "border-primary bg-primary/5"
                : "border-border hover:bg-elevated-bg"
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-slate-800 p-2.5 text-white">
                <Moon size={19} />
              </div>
              <div>
                <p className="text-sm font-semibold">Dark Mode</p>
                <p className="mt-1 text-xs text-text-secondary">
                  Easy on the eyes
                </p>
              </div>
            </div>

            {isDark && (
              <CheckCircle2 size={19} className="text-primary" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              if (isDark) toggleTheme();
            }}
            className={`flex items-center justify-between rounded-xl border p-4 text-left transition ${
              !isDark
                ? "border-primary bg-primary/5"
                : "border-border hover:bg-elevated-bg"
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-amber-100 p-2.5 text-amber-600">
                <Sun size={19} />
              </div>
              <div>
                <p className="text-sm font-semibold">Light Mode</p>
                <p className="mt-1 text-xs text-text-secondary">
                  Clean and bright
                </p>
              </div>
            </div>

            {!isDark && (
              <CheckCircle2 size={19} className="text-primary" />
            )}
          </button>
        </div>
      </section>

      {/* Security */}
      <section className="rounded-2xl border border-border bg-card-bg p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-success/10 p-3 text-success">
            <ShieldCheck size={20} />
          </div>

          <div>
            <h2 className="font-semibold">Account Security</h2>
            <p className="mt-1 text-sm text-text-secondary">
              Information about your account protection.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col justify-between gap-4 rounded-xl border border-border p-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <LockKeyhole size={19} className="text-text-secondary" />
            <div>
              <p className="text-sm font-medium">
                JWT Authentication
              </p>
              <p className="mt-1 text-xs text-text-secondary">
                Your account uses token-based authentication.
              </p>
            </div>
          </div>

          <span className="w-fit rounded-full bg-success/10 px-3 py-1 text-xs font-semibold text-success">
            Active
          </span>
        </div>
      </section>
    </div>
  );
}

export default Settings;
