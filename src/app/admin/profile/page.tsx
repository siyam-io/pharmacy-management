import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { PageHeader } from "@/components/ui/page-header";
import { ProfileDetailsForm } from "@/components/admin/profile/profile-details-form";
import { PasswordChangeForm } from "@/components/admin/profile/password-change-form";

export default async function AdminProfilePage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="My Profile"
        subtitle="Manage your personal account details and security credentials."
      />
      <div className="grid gap-6">
        <ProfileDetailsForm user={user} />
        <PasswordChangeForm />
      </div>
    </div>
  );
}
