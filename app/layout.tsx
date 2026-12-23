import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { WebsiteAnalytics } from "@/components/website-analytics";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Bimbel Mandiri | Belajar Lebih Terarah",
  description:
    "Temukan program bimbingan belajar yang sesuai dengan kebutuhan dan tujuan belajar siswa.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      data-theme="light"
      data-accent="blue"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <WebsiteAnalytics />
      </body>
    </html>
  );
}
