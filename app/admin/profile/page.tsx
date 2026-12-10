import type { Metadata } from "next";
import { AdminProfile } from "@/components/admin/admin-profile";

export const metadata: Metadata = {
  title: "Profil Saya | Bimbel Mandiri Miss Yuni",
  description: "Lihat dan lengkapi profil akun pengelola.",
};

export default function AdminProfilePage() {
  return <AdminProfile />;
}
