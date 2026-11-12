import LoginForm from "./LoginForm";

export const metadata = {
  title: "Admin Login",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLoginPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-[#0f0f0f] px-4">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#171717] p-8 shadow-2xl">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-white">
            Admin <span className="text-[#00E187]">Login</span>
          </h1>

          <p className="mt-2 text-sm text-gray-400">
            Sign in to manage your blog posts.
          </p>
        </div>

        <LoginForm />
      </div>
    </main>
  );
}