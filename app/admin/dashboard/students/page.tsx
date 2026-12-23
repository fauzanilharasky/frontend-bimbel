import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin/admin-dashboard";

export const metadata: Metadata = {
  title: "Data Siswa | Ruang Pengelola",
  description: "Kelola data dan verifikasi siswa Bimbel Mandiri Miss Yuni.",
};

export default function AdminStudentsPage() {
  return <AdminDashboard page="students" />;
}
