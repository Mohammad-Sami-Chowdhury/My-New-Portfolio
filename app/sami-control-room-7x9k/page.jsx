import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import LoginForm from "../admin/login/LoginForm";
import { verifyAdminToken } from "../lib/auth";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Login",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function HiddenAdminLoginPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_session")?.value;
  const admin = verifyAdminToken(token);

  if (admin) {
    redirect("/admin");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080D0B] px-4 py-8">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#171717] p-5 shadow-2xl sm:p-8">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-white">
            Admin <span className="text-[var(--accent)]">Login</span>
          </h1>
          <p className="mt-2 text-sm text-gray-400">
            Sign in to manage your portfolio.
          </p>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
