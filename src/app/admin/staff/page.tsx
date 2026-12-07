import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { listStaff } from "@/services/staff.service";
import { StaffManager } from "@/components/admin/staff/staff-manager";

export default async function AdminStaffPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    redirect("/admin");
  }

  const initialStaff = await listStaff();

  return <StaffManager initialStaff={initialStaff} currentUserId={user.id} />;
}
