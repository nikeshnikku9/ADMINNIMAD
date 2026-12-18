import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

export default async function AdminLayout({ children }) {
  if (!await getCurrentUser()) redirect("/admin/login");
  return <div style={{ minHeight: "100vh", background: "#1a0d08" }}>{children}</div>;
}
