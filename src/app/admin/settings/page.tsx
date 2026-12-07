import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getSystemSettings } from "@/services/settings.service";
import { PageHeader } from "@/components/ui/page-header";
import { SettingsForm } from "@/components/admin/settings/settings-form";

export default async function AdminSettingsPage() {
  await connection();
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    redirect("/admin");
  }

  const settings = await getSystemSettings();

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="System Settings"
        subtitle="Configure pharmacy branding, contact information, currency, and tax."
      />
      <SettingsForm
        key={`${settings.id}-${settings.operatingHours}-${settings.codChargeInsideDhaka}-${settings.codChargeOutsideDhaka}`}
        initialSettings={settings}
      />
    </div>
  );
}
