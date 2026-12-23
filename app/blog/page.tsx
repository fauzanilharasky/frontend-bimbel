import type { Metadata } from "next";
import BlogPage from "@/components/blog/blog-page";

export const metadata: Metadata = {
  title: "Blog & Tips Belajar | Bimbel Mandiri Miss Yuni",
  description:
    "Temukan tips belajar, trik matematika, informasi kelas offline, dan inspirasi untuk mendampingi perjalanan belajar siswa SD, SMP, dan SMA.",
};

export default function BlogRoute() {
  return <BlogPage />;
}
