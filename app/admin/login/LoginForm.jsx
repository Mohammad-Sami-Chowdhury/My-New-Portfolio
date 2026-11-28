"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { GlassPanel, GlassButton, GlassInput } from "@/components/sami-glass";

export default function LoginForm() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      router.replace("/admin");
      router.refresh();
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <GlassPanel as="form" optical={false} onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
      <div>
        <label className="mb-2 block text-sm text-gray-300">
          Email Address
        </label>

        <GlassInput
          type="email"
          required
          autoComplete="username"
          placeholder="admin@example.com"
          value={formData.email}
          onChange={(e) =>
            setFormData({
              ...formData,
              email: e.target.value,
            })
          }
          className="w-full rounded-lg border border-white/10 bg-[#222] px-4"
          inputClassName="py-3 text-white"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm text-gray-300">
          Password
        </label>

        <GlassInput
          type="password"
          required
          autoComplete="current-password"
          placeholder="Enter your password"
          value={formData.password}
          onChange={(e) =>
            setFormData({
              ...formData,
              password: e.target.value,
            })
          }
          className="w-full rounded-lg border border-white/10 bg-[#222] px-4"
          inputClassName="py-3 text-white"
        />
      </div>

      {error && (
        <p className="text-sm text-red-400">{error}</p>
      )}

      <GlassButton
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-[var(--accent)] py-3 font-semibold text-black transition hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Signing in..." : "Sign In"}
      </GlassButton>
    </GlassPanel>
  );
}