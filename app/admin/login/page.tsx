
"use client";

import { useState, useEffect, FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function checkSession() {
      try {
        const response = await fetch("/api/admin/me", {
          cache: "no-store",
        });

        if (response.ok && active) {
          router.replace("/admin");
          return;
        }
      } catch {
        // Allow login if session check fails.
      }

      if (active) {
        setCheckingSession(false);
      }
    }

    checkSession();

    return () => {
      active = false;
    };
  }, [router]);

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(data.message || "Invalid email or password.");
        setLoading(false);
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Unable to connect. Please try again.");
      setLoading(false);
    }
  }

  if (checkingSession) {
    return (
      <main className="min-h-screen bg-[#080808] flex items-center justify-center">
        <LoaderCircle className="w-8 h-8 text-[#D8A73B] animate-spin" />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080808] text-white flex items-center justify-center px-5 py-12">
      <div className="w-full max-w-[440px]">

        <div className="text-center mb-10">
          <div className="w-16 h-16 rounded-2xl border border-[#D8A73B]/40 bg-[#D8A73B]/10 flex items-center justify-center mx-auto mb-5">
            <LockKeyhole className="w-7 h-7 text-[#D8A73B]" />
          </div>

          <h1 className="text-2xl sm:text-3xl font-semibold tracking-[0.12em]">
            THE MODERN PERFUMES
          </h1>

          <p className="text-[#D8A73B] text-xs tracking-[0.28em] uppercase mt-3">
            Administration Portal
          </p>
        </div>

        <div className="bg-[#111111] border border-white/10 rounded-2xl p-7 sm:p-9 shadow-2xl">

          <div className="mb-8">
            <h2 className="text-2xl font-semibold">
              Welcome Back
            </h2>

            <p className="text-sm text-gray-400 mt-2">
              Sign in to manage your store.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">

            <div>
              <label className="block text-sm text-gray-300 mb-2">
                Email Address
              </label>

              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter admin email"
                  autoComplete="username"
                  maxLength={254}
                  required
                  className="w-full h-12 bg-[#080808] border border-white/10 rounded-lg pl-12 pr-4 text-sm text-white outline-none focus:border-[#D8A73B] transition-colors placeholder:text-gray-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-300 mb-2">
                Password
              </label>

              <div className="relative">
                <LockKeyhole className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />

                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  maxLength={128}
                  required
                  className="w-full h-12 bg-[#080808] border border-white/10 rounded-lg pl-12 pr-12 text-sm text-white outline-none focus:border-[#D8A73B] transition-colors placeholder:text-gray-600"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#D8A73B]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-lg px-4 py-3">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-[#D8A73B] hover:bg-[#D8A73B] text-black font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <LoaderCircle className="w-5 h-5 animate-spin" />
                  Signing In...
                </>
              ) : (
                "Sign In to Dashboard"
              )}
            </button>

          </form>

          <div className="border-t border-white/10 mt-7 pt-6 flex items-center justify-center gap-2 text-gray-500 text-xs">
            <ShieldCheck size={16} className="text-[#D8A73B]" />
            Secure Administrator Access
          </div>
        </div>

        <p className="text-center text-gray-600 text-xs mt-7">
          © {new Date().getFullYear()} The Modern Perfumes. All rights reserved.
        </p>

      </div>
    </main>
  );
}
