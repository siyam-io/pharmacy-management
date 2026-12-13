import type { Role } from "@prisma/client";
import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  Boxes,
  ClipboardList,
  FolderTree,
  LayoutDashboard,
  Pill,
  PlusCircle,
  Receipt,
  ScrollText,
  Settings,
  ShoppingCart,
  Store,
  UserCircle,
  UserCog,
  Users,
  Wallet,
} from "lucide-react";

export interface AdminNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  roles?: Role[];
}

export interface AdminNavGroup {
  title: string;
  items: AdminNavItem[];
}

export const ADMIN_NAV_GROUPS: AdminNavGroup[] = [
  {
    title: "Overview",
    items: [{ label: "Dashboard", href: "/admin", icon: LayoutDashboard }],
  },
  {
    title: "Sales & POS",
    items: [
      { label: "POS Panel", href: "/admin/pos", icon: ShoppingCart },
      { label: "All Sales", href: "/admin/sales", icon: Receipt },
      { label: "Customers", href: "/admin/customers", icon: Users },
    ],
  },
  {
    title: "Inventory",
    items: [
      { label: "Medicine List", href: "/admin/medicines", icon: Pill },
      { label: "Add Medicine", href: "/admin/medicines/new", icon: PlusCircle },
      { label: "Categories", href: "/admin/categories", icon: FolderTree },
      { label: "Stock & Batches", href: "/admin/stock", icon: Boxes },
      { label: "Purchases", href: "/admin/purchases", icon: ClipboardList, roles: ["ADMIN", "PHARMACIST"] },
    ],
  },
  {
    title: "Finance & Reports",
    items: [
      { label: "Expenses", href: "/admin/expenses", icon: Wallet, roles: ["ADMIN", "PHARMACIST"] },
      { label: "Reports", href: "/admin/reports", icon: BarChart3, roles: ["ADMIN", "PHARMACIST"] },
    ],
  },
  {
    title: "System",
    items: [
      {
        label: "Staffs",
        href: "/admin/staff",
        icon: UserCog,
        roles: ["ADMIN"],
      },
      {
        label: "Settings",
        href: "/admin/settings",
        icon: Settings,
        roles: ["ADMIN"],
      },
      {
        label: "Activity Logs",
        href: "/admin/logs",
        icon: ScrollText,
        roles: ["ADMIN"],
      },
      { label: "Profile", href: "/admin/profile", icon: UserCircle },
      { label: "Storefront", href: "/", icon: Store },
    ],
  },
];
