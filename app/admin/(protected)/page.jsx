
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ResponsiveButton as Button } from "@/components/ResponsiveGlisse";
import {
  FileText,
  FolderKanban,
  MessageSquareQuote,
  Plus,
  Settings,
  LogOut,
  LayoutDashboard,
} from "lucide-react";

export default function AdminDashboard() {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Logout failed");
      }

      router.replace("/admin/login");
      router.refresh();
    } catch (error) {
      console.error(error);
      setLoggingOut(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#080D0B] px-4 py-6 text-white sm:p-6 md:p-10">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <header className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">
              Admin <span className="text-[var(--accent)]">Dashboard</span>
            </h1>

            <p className="mt-2 text-sm text-gray-400">
              Manage your portfolio content, projects, blog and reviews.
            </p>
          </div>

          <Button
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-sm transition hover:border-red-500 hover:text-red-400 disabled:opacity-50"
          >
            <LogOut size={17} />
            {loggingOut ? "Logging out..." : "Logout"}
          </Button>
        </header>

        {/* Overview */}
        <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

          {/* Dashboard Card */}
          <div className="rounded-xl border border-white/10 bg-[#171717] p-6">
            <LayoutDashboard className="mb-4 text-[var(--accent)]" size={28} />

            <h2 className="text-lg font-semibold">
              Dashboard
            </h2>

            <p className="mt-2 text-sm text-gray-400">
              Manage your blog from one place.
            </p>
          </div>

          {/* Blog Posts Card */}
          <div className="rounded-xl border border-white/10 bg-[#171717] p-6">
            <FileText className="mb-4 text-[var(--accent)]" size={28} />

            <h2 className="text-lg font-semibold">
              Blog Posts
            </h2>

            <p className="mt-2 text-sm text-gray-400">
              Create, edit and manage your articles.
            </p>

            <Button
              onClick={() => router.push("/admin/posts")}
              className="mt-4 text-sm font-semibold text-[var(--accent)] transition hover:text-[var(--accent-hover)]"
            >
              Manage Posts →
            </Button>
          </div>

          {/* Projects Card */}
          <div className="rounded-xl border border-white/10 bg-[#171717] p-6">
            <FolderKanban className="mb-4 text-[var(--accent)]" size={28} />
            <h2 className="text-lg font-semibold">Projects</h2>
            <p className="mt-2 text-sm text-gray-400">
              Create, edit and manage your portfolio projects.
            </p>
            <Button
              onClick={() => router.push("/admin/projects")}
              className="mt-4 text-sm font-semibold text-[var(--accent)] transition hover:text-[var(--accent-hover)]"
            >
              Manage Projects →
            </Button>
          </div>

          {/* Reviews Card */}
          <div className="rounded-xl border border-white/10 bg-[#171717] p-6">
            <MessageSquareQuote className="mb-4 text-[var(--accent)]" size={28} />
            <h2 className="text-lg font-semibold">Reviews</h2>
            <p className="mt-2 text-sm text-gray-400">
              Approve visitor reviews and manage your testimonials.
            </p>
            <Button
              onClick={() => router.push("/admin/reviews")}
              className="mt-4 text-sm font-semibold text-[var(--accent)] transition hover:text-[var(--accent-hover)]"
            >
              Manage Reviews →
            </Button>
          </div>

          {/* Settings Card */}
          <div className="rounded-xl border border-white/10 bg-[#171717] p-6">
            <Settings className="mb-4 text-[var(--accent)]" size={28} />

            <h2 className="text-lg font-semibold">
              Settings
            </h2>

            <p className="mt-2 text-sm text-gray-400">
              Manage your blog configuration.
            </p>
          </div>

        </section>

        {/* Quick Actions */}
        <section className="mt-8 rounded-xl border border-white/10 bg-[#171717] p-4 sm:mt-10 sm:p-6">
          <h2 className="mb-5 text-xl font-semibold">
            Quick Actions
          </h2>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">

            {/* Create New Post */}
            <Button
              onClick={() => router.push("/admin/posts/new")}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-black transition hover:bg-[var(--accent-hover)] sm:w-auto sm:px-5"
            >
              <Plus size={19} />
              Create New Post
            </Button>

            {/* Manage Projects */}
            <Button
              onClick={() => router.push("/admin/projects")}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 px-4 py-3 text-sm font-semibold text-white transition hover:border-[var(--accent)] hover:text-[var(--accent)] sm:w-auto sm:px-5"
            >
              <FolderKanban size={19} />
              Manage Projects
            </Button>

            {/* Manage Reviews */}
            <Button
              onClick={() => router.push("/admin/reviews")}
              className="flex items-center gap-2 rounded-lg border border-white/10 px-5 py-3 font-semibold text-white transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <MessageSquareQuote size={19} />
              Manage Reviews
            </Button>

            {/* Manage Blog Posts */}
            <Button
              onClick={() => router.push("/admin/posts")}
              className="flex items-center gap-2 rounded-lg border border-white/10 px-5 py-3 font-semibold text-white transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <FileText size={19} />
              Manage Blog Posts
            </Button>

          </div>
        </section>

      </div>
    </main>
  );
}
