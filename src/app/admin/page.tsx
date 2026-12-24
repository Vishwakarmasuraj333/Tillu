import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/AdminShell";

export const metadata: Metadata = {
  title: "Admin SaaS Console",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authConfigured = Boolean(
    process.env.ADMIN_API_TOKEN || process.env.ADMIN_SESSION_SECRET
  );
  return <AdminShell tokenConfigured={authConfigured} />;
}
