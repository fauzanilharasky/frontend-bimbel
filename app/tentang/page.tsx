import type { Metadata } from "next";
import AboutPage from "@/components/landing/about-page";

export const metadata: Metadata = {
  title: "Tentang Bimbel Mandiri Miss Yuni",
  description:
    "Kenali profil Bimbel Mandiri Miss Yuni, bimbingan belajar offline yang mendampingi siswa SD, SMP, dan SMA.",
};

export default function TentangPage() {
  return <AboutPage />;
}
