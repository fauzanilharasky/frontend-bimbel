import type { Metadata } from "next";
import LandingPage from "@/components/landing/landing-page";

export const metadata: Metadata = {
  title: "Bimbel Mandiri Miss Yuni | Bimbingan Belajar Tatap Muka",
  description:
    "Bimbingan belajar tatap muka untuk SD, SMP, SMA, Matematika, Bahasa Inggris, dan persiapan ujian. Kenali program Bimbel Mandiri Miss Yuni.",
  openGraph: {
    title: "Bimbel Mandiri Miss Yuni",
    description:
      "Teman belajar tatap muka untuk membantu siswa belajar lebih terarah dan percaya diri.",
    locale: "id_ID",
    type: "website",
  },
};

export default function Home() {
  return <LandingPage />;
}
