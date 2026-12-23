import type { Metadata } from "next";
import { WorkspaceShell } from "@/components/workspace/WorkspaceShell";

export const metadata: Metadata = {
  title: "Customer Workspace",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function WorkspacePage() {
  const authConfigured = Boolean(
    process.env.ADMIN_API_TOKEN || process.env.ADMIN_SESSION_SECRET
  );
  return <WorkspaceShell authConfigured={authConfigured} />;
}
