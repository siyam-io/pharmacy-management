import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getCustomerOrderHistory } from "@/services/customer-history.service";
import { PageHeader } from "@/components/ui/page-header";
import { ProfileDetailsForm } from "@/components/admin/profile/profile-details-form";
import { PasswordChangeForm } from "@/components/admin/profile/password-change-form";
import { CustomerOrderHistory } from "@/components/store/customer-order-history";
import { ProfileActions } from "@/components/store/profile-actions";

export default async function StoreProfilePage() {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const orders = await getCustomerOrderHistory(user.id);

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6">
      <PageHeader
        title="My Account & Order History"
        subtitle="Manage your profile details, password, and track your medicine orders."
        action={<ProfileActions isStaff={user.role !== "CUSTOMER"} />}
      />
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <ProfileDetailsForm user={user} />
          <PasswordChangeForm />
        </div>
        <div className="lg:col-span-7">
          <CustomerOrderHistory orders={orders} />
        </div>
      </div>
    </div>
  );
}
