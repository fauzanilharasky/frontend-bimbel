import type { Metadata } from "next";
import { AdminLoginForm } from "@/components/admin/admin-login-form";

export const metadata: Metadata = {
  title: "Login Admin | Bimbel Mandiri Miss Yuni",
  description: "Masuk ke dashboard admin Bimbel Mandiri Miss Yuni.",
};

export default function AdminLoginPage() {
  return <AdminLoginForm />;
}
