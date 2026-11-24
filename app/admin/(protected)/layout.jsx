import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyAdminToken } from "../../lib/auth";

export const dynamic = "force-dynamic";

export default function ProtectedAdminLayout({ children }) {
  const token = cookies().get("admin_session")?.value;

  const admin = verifyAdminToken(token);

  if (!admin) {
    redirect("/sami-control-room-7x9k");
  }

  return children;
}