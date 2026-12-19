
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  Save,
  RefreshCw,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

export default function AdminSettingsPage() {
  const router = useRouter();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError("Please fill in all password fields.");
      return;
    }

    if (newPassword.length < 12) {
      setError("New password must contain at least 12 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      setError("New password must be different from current password.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch("/api/admin/change-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });

      const data = await response.json();

      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to change password.");
      }

      setSuccess(
        "Password changed successfully. Please log in again with your new password."
      );

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      setTimeout(() => {
        router.replace("/admin/login");
      }, 1800);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-white/10 bg-[#080808] px-4 py-3 pr-12 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-[#D8A73B]/60";

  return (
    <main className="min-h-screen bg-[#080808] text-white">
      {/* Header - Same as Products, Orders and Customers */}
      <header className="h-[80px] border-b border-white/10 bg-[#101010] flex items-center justify-between px-5 sm:px-8">
        <div>
          <h1 className="text-lg sm:text-xl font-semibold">
            Settings
          </h1>

          <p className="text-xs text-gray-500 mt-1">
            Manage your administrator account and security
          </p>
        </div>

        <button
          onClick={() => window.location.reload()}
          disabled={loading}
          className="flex items-center gap-2 bg-[#D8A73B] hover:bg-[#D8A73B] text-black font-semibold text-xs sm:text-sm px-3 sm:px-5 py-3 rounded-lg transition-colors disabled:opacity-50"
        >
          <RefreshCw size={18} />
          <span>Refresh</span>
        </button>
      </header>

      <div className="max-w-[1500px] mx-auto p-5 sm:p-8">
        {/* Account Overview */}
        <div className="mb-6 rounded-xl border border-white/10 bg-[#111111] p-5 sm:p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#D8A73B]/20 bg-[#D8A73B]/10">
              <ShieldCheck size={24} className="text-[#D8A73B]" />
            </div>

            <div>
              <h2 className="font-semibold">
                Administrator Security
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Keep your administrator account protected.
              </p>
            </div>
          </div>
        </div>

        {/* Password Form */}
        <div className="max-w-2xl rounded-xl border border-white/10 bg-[#111111] p-5 sm:p-7">
          <div className="mb-7 flex items-center gap-3">
            <Lock size={20} className="text-[#D8A73B]" />

            <div>
              <h2 className="font-semibold">Change Password</h2>

              <p className="mt-1 text-xs text-gray-500">
                Update your administrator login password.
              </p>
            </div>
          </div>

          {error && (
            <div className="mb-5 flex items-start gap-3 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          {success && (
            <div className="mb-5 flex items-start gap-3 rounded-lg border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-400">
              <CheckCircle size={18} className="mt-0.5 shrink-0" />
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Current Password */}
            <div>
              <label className="mb-2 block text-sm text-gray-400">
                Current Password
              </label>

              <div className="relative">
                <input
                  type={showCurrent ? "text" : "password"}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  autoComplete="current-password"
                  className={inputClass}
                />

                <button
                  type="button"
                  onClick={() => setShowCurrent(!showCurrent)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 transition hover:text-[#D8A73B]"
                >
                  {showCurrent ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            {/* New Password */}
            <div>
              <label className="mb-2 block text-sm text-gray-400">
                New Password
              </label>

              <div className="relative">
                <input
                  type={showNew ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  autoComplete="new-password"
                  className={inputClass}
                />

                <button
                  type="button"
                  onClick={() => setShowNew(!showNew)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 transition hover:text-[#D8A73B]"
                >
                  {showNew ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>

              <p className="mt-2 text-xs text-gray-600">
                Minimum 12 characters required.
              </p>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="mb-2 block text-sm text-gray-400">
                Confirm New Password
              </label>

              <div className="relative">
                <input
                  type={showConfirm ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  autoComplete="new-password"
                  className={inputClass}
                />

                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 transition hover:text-[#D8A73B]"
                >
                  {showConfirm ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            {/* Submit */}
            <div className="border-t border-white/10 pt-5">
              <button
                type="submit"
                disabled={loading || Boolean(success)}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#D8A73B] px-5 py-3.5 text-sm font-semibold text-black transition hover:bg-[#D8A73B] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                {loading ? (
                  <RefreshCw size={17} className="animate-spin" />
                ) : (
                  <Save size={17} />
                )}

                {loading ? "Updating..." : "Update Password"}
              </button>
            </div>
          </form>
        </div>

        {/* Security Note */}
        <div className="mt-6 flex max-w-2xl items-start gap-3 rounded-xl border border-[#D8A73B]/10 bg-[#D8A73B]/[0.04] p-5">
          <ShieldCheck
            size={20}
            className="mt-0.5 shrink-0 text-[#D8A73B]"
          />

          <div>
            <h3 className="text-sm font-medium text-gray-300">
              Security Information
            </h3>

            <p className="mt-2 text-xs leading-6 text-gray-500">
              Your password is securely hashed before being saved.
              Changing your password will invalidate your existing
              administrator session, requiring you to log in again.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
