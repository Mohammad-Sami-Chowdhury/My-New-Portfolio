"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  FileText,
  FolderKanban,
  MessageSquareQuote,
  Plus,
  Settings,
  LogOut,
  LayoutDashboard,
} from "lucide-react";
import { GlassCard, GlassPanel, GlassButton } from "@/components/sami-glass";

export default function AdminDashboard() {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) throw new Error("Logout failed");
      router.replace("/admin/login");
      router.refresh();
    } catch (error) {
      console.error(error);
      setLoggingOut(false);
    }
  };

  const cards = [
    { title: "Dashboard", description: "Manage your blog from one place.", icon: LayoutDashboard },
    { title: "Blog Posts", description: "Create, edit and manage your articles.", icon: FileText, action: () => router.push("/admin/posts"), actionLabel: "Manage Posts" },
    { title: "Projects", description: "Create, edit and manage your portfolio projects.", icon: FolderKanban, action: () => router.push("/admin/projects"), actionLabel: "Manage Projects" },
    { title: "Reviews", description: "Approve visitor reviews and manage your testimonials.", icon: MessageSquareQuote, action: () => router.push("/admin/reviews"), actionLabel: "Manage Reviews" },
    { title: "Settings", description: "Manage your blog configuration.", icon: Settings },
  ];

  const actions = [
    { label: "Create New Post", icon: Plus, onClick: () => router.push("/admin/posts/new"), primary: true },
    { label: "Manage Projects", icon: FolderKanban, onClick: () => router.push("/admin/projects") },
    { label: "Manage Reviews", icon: MessageSquareQuote, onClick: () => router.push("/admin/reviews") },
    { label: "Manage Blog Posts", icon: FileText, onClick: () => router.push("/admin/posts") },
  ];

  return (
    <main className="min-h-screen bg-[#080D0B] px-4 py-6 text-white sm:p-6 md:p-10">
      <div className="mx-auto max-w-7xl">
        <header className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">
              Admin <span className="text-[var(--accent)]">Dashboard</span>
            </h1>
            <p className="mt-2 text-sm text-gray-400">
              Manage your portfolio content, projects, blog and reviews.
            </p>
          </div>
          <GlassButton
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-sm transition hover:border-red-500 hover:text-red-400 disabled:opacity-50"
          >
            <LogOut size={17} />
            {loggingOut ? "Logging out..." : "Logout"}
          </GlassButton>
        </header>

        <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map(({ title, description, icon: Icon, action, actionLabel }) => (
            <GlassCard key={title} as="article" optical={false} className="rounded-xl p-6">
              <Icon className="mb-4 text-[var(--accent)]" size={28} />
              <h2 className="text-lg font-semibold">{title}</h2>
              <p className="mt-2 text-sm text-gray-400">{description}</p>
              {action ? (
                <GlassButton
                  onClick={action}
                  className="mt-4 px-0 py-1 text-sm font-semibold text-[var(--accent)] transition hover:text-[var(--accent-hover)]"
                >
                  {actionLabel} →
                </GlassButton>
              ) : null}
            </GlassCard>
          ))}
        </section>

        <GlassPanel as="section" optical={false} className="mt-8 p-4 sm:mt-10 sm:p-6">
          <h2 className="mb-5 text-xl font-semibold">Quick Actions</h2>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {actions.map(({ label, icon: Icon, onClick, primary }) => (
              <GlassButton
                key={label}
                onClick={onClick}
                className={primary
                  ? "flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-black transition hover:bg-[var(--accent-hover)] sm:w-auto sm:px-5"
                  : "flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 px-4 py-3 text-sm font-semibold text-white transition hover:border-[var(--accent)] hover:text-[var(--accent)] sm:w-auto sm:px-5"}
              >
                <Icon size={19} />
                {label}
              </GlassButton>
            ))}
          </div>
        </GlassPanel>
      </div>
    </main>
  );
}
