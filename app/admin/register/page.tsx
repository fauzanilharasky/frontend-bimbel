import type { Metadata } from "next";
import { AdminRegisterForm } from "@/components/admin/admin-register-form";

export const metadata: Metadata = {
  title: "Daftar Admin | Bimbel Mandiri Miss Yuni",
  description: "Daftarkan akun admin dengan kode undangan Bimbel Mandiri Miss Yuni.",
};

export default function AdminRegisterPage() {
  return <AdminRegisterForm />;
}
