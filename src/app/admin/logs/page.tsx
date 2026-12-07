import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { listActivityLogs } from "@/services/audit.service";
import { LogsManager } from "@/components/admin/logs/logs-manager";

export default async function AdminLogsPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    redirect("/admin");
  }

  const initialData = await listActivityLogs({ page: 1, limit: 20 });
  return <LogsManager initialData={initialData} />;
}
