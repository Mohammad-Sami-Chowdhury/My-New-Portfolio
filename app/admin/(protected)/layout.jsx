import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyAdminToken } from "../../lib/auth";
import AdminNavigation from "@/components/AdminNavigation";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({ children }) {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_session")?.value;

  const admin = verifyAdminToken(token);

  if (!admin) {
    redirect("/sami-control-room-7x9k");
  }

  return (
    <>
      <AdminNavigation />
      {children}
    </>
  );
}