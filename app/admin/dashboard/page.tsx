import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin/admin-dashboard";

export const metadata: Metadata = {
  title: "Dashboard Admin | Bimbel Mandiri Miss Yuni",
  description: "Pratinjau dashboard admin Bimbel Mandiri Miss Yuni.",
};

export default function AdminDashboardPage() {
  return <AdminDashboard />;
}
