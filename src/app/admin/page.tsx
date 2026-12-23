import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/AdminShell";

export const metadata: Metadata = {
  title: "Admin SaaS Console",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function AdminPage() {
  const tokenConfigured = Boolean(process.env.ADMIN_API_TOKEN);
  return <AdminShell tokenConfigured={tokenConfigured} />;
}
