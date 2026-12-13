import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getCustomerDashboard } from "@/services/customer-dashboard.service";
import { CustomerDashboard } from "@/components/store/customer-dashboard";

export default async function StoreCustomerDashboardPage() {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const summary = await getCustomerDashboard(user.id);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <CustomerDashboard customerName={user.name} summary={summary} />
    </div>
  );
}
