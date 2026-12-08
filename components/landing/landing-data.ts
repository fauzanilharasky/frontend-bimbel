import type { LucideIcon } from "lucide-react";
import {
  BookOpen,
  Calculator,
  Clock3,
  GraduationCap,
  Languages,
  Lightbulb,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";

export const WHATSAPP_NUMBER = "6285264424281";
export const WHATSAPP_DISPLAY = "+62 852-6442-4281 (placeholder)";
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}`;
export const EMAIL_ADDRESS = "arthuryuni@gmail.com";
export const EMAIL_DISPLAY = "arthuryuni@gmail.com";

export const impactStats = [
  { value: "50+", label: "Siswa dibimbing", icon: Users },
  { value: "2+", label: "Guru pendamping", icon: GraduationCap },
  { value: "10+", label: "Tahun Pengalaman", icon: Clock3 },
];

export type Program = {
  name: string;
  audience: string;
  description: string;
  icon: LucideIcon;
  tone: "blue" | "yellow" | "sky" | "peach" | "mint" | "lavender";
  image?: {
    src: string;
    alt: string;
  };
};

export const programs: Program[] = [
  {
    name: "Bimbingan Belajar SD",
    audience: "Kelas 1-6 SD",
    description:
      "Pendampingan pelajaran sekolah untuk membantu membangun kebiasaan dan pemahaman dasar.",
    icon: BookOpen,
    tone: "blue",
    image: {
      src: "/card/sd.jpg",
      alt: "Guru mendampingi siswa SD belajar bersama di kelas bimbingan",
    },
  },
  {
    name: "Bimbingan Belajar SMP",
    audience: "Kelas 7-9 SMP",
    description:
      "Belajar lebih terarah dan berlatih menghadapi materi sekolah di setiap jenjang.",
    icon: GraduationCap,
    tone: "yellow",
    image: {
      src: "/card/smp.jpg",
      alt: "Guru mendampingi siswa SMP belajar bersama di kelas bimbingan",
    },
  },
  {
    name: "Bimbingan Belajar SMA",
    audience: "Kelas 10-12 SMA",
    description:
      "Pendampingan materi sekolah sesuai kebutuhan dan target belajar siswa.",
    icon: Lightbulb,
    tone: "sky",
    image: {
      src: "/card/sma.jpg",
      alt: "Guru mendampingi siswa SMA belajar bersama di kelas bimbingan",
    },
  },
  {
    name: "Kelas Matematika",
    audience: "SD, SMP, dan SMA",
    description:
      "Latihan soal dan pembahasan konsep matematika dengan langkah yang mudah diikuti.",
    icon: Calculator,
    tone: "peach",
    image: {
      src: "/card/mtk.jpg",
      alt: "Guru mendampingi siswa MTK belajar bersama di kelas bimbingan",
    },
  },
  {
    name: "Kelas Bahasa Inggris",
    audience: "SD, SMP, dan SMA",
    description:
      "Belajar kosakata, tata bahasa, dan materi Bahasa Inggris sesuai jenjang sekolah.",
    icon: Languages,
    tone: "mint",
  },
];

export const advantages = [
  {
    title: "Pengajar berpengalaman",
    description:
      "Pendekatan belajar dan informasi pengalaman pengajar dapat disesuaikan setelah profil lengkap tersedia.",
    icon: GraduationCap,
  },
  {
    title: "Belajar tatap muka",
    description:
      "Siswa belajar dan berdiskusi langsung bersama pengajar di lokasi bimbingan.",
    icon: Users,
  },
  {
    title: "Suasana belajar nyaman",
    description:
      "Ruang belajar yang ramah membantu siswa lebih nyaman bertanya dan berlatih.",
    icon: Sparkles,
  },
  {
    title: "Pendampingan siswa",
    description:
      "Perkembangan dan kebutuhan belajar menjadi bagian dari komunikasi selama pendampingan.",
    icon: BookOpen,
  },
  {
    title: "Kelas terkontrol",
    description:
      "Informasi jumlah siswa per kelas dapat disesuaikan dengan kapasitas kelas yang tersedia.",
    icon: ShieldCheck,
  },
  {
    title: "Komunikasi dengan orang tua",
    description:
      "Orang tua dapat berdiskusi mengenai proses, jadwal, dan kebutuhan belajar siswa.",
    icon: MessageCircle,
  },
];

export const schedules = [
  {
    program: "Bimbingan Belajar SD",
    days: "Senin, Rabu & Jumat",
    time: "10:00 - 11:00 WIB",
  },
  {
    program: "Bimbingan Belajar SMP",
    days: "Senin, Selasa & Rabu",
    time: "14:00 - 15:00 WIB",
  },
  {
    program: "Bimbingan Belajar SMA",
    days: "Senin, Rabu & Jumat",
    time: "16:00 - 17:00 WIB",
  },
  {
    program: "Matematika & Bahasa Inggris",
    days: "Kamis & Jumat",
    time: "20:00 - 21:00 WIB",
  },
];

export const testimonials = [
  {
    date: "2026-08-01",
    quote:
      "sangat membantu saya dalam memahami proses penyusunan tugas akhir, hingga mempersiapkan presentasi. Bimbingannya jelas dan membantu saya lebih percaya diri dalam menyelesaikan tugas akhir.",
    name: "Fauzan Ilharasky",
    context: "Lulusan Politeknik Negeri Batam ",
  },
  {
    date: "2024-06-01",
    quote:
      "Tambahkan kesan orang tua tentang proses pendampingan dan komunikasi selama belajar.",
    name: "Orang tua siswa — placeholder",
    context: "Testimoni menunggu konfirmasi",
  },
  {
    date: "2024-06-01",
    quote:
      "Gunakan kutipan singkat dari siswa atau orang tua yang sudah menyetujui publikasi.",
    name: "Siswa Bimbel — placeholder",
    context: "Testimoni menunggu konfirmasi",
  },
];

export const questions = [
  {
    title: "Program belajar apa saja yang tersedia?",
    content:
      "Saat ini halaman ini menampilkan program bimbingan SD, SMP, SMA, Matematika, Bahasa Inggris, dan persiapan ujian. Tanyakan ketersediaan kelas melalui WhatsApp.",
  },
  {
    title: "Apakah pembelajarannya dilakukan secara tatap muka?",
    content:
      "Ya. Bimbel Mandiri Miss Yuni berfokus pada bimbingan belajar offline/tatap muka. Alamat lengkap akan ditambahkan setelah dikonfirmasi.",
  },
  {
    title: "Bagaimana cara mendaftar?",
    content:
      "Tekan tombol Daftar Sekarang atau Hubungi WhatsApp untuk berdiskusi mengenai jenjang, program, jadwal, dan proses pendaftaran.",
  },
  {
    title: "Berapa biaya program bimbingan belajar?",
    content:
      "Informasi harga masih placeholder. Hubungi pengelola untuk menanyakan biaya terbaru sesuai program dan jadwal yang tersedia.",
  },
  {
    title: "Bagaimana cara mengetahui jadwal kelas?",
    content:
      "Hari dan jam belajar pada halaman ini merupakan placeholder. Silakan konfirmasi jadwal yang tersedia sebelum mendaftar.",
  },
];

export const locationDetails = [
  {
    label: "Alamat",
    value:
      "Jl. Taman Raya Tahap 3 blok .HE No.23, RT.003/RW.024, Belian, Kec. Batam Kota, Kota Batam, Kepulauan Riau 29464",
    icon: MapPin,
  },
  {
    label: "Jam operasional",
    value: "Senin-Jum'at, (08:00 - 21:00 WIB)",
    icon: Clock3,
  },
  {
    label: "WhatsApp",
    value: WHATSAPP_DISPLAY,
    icon: MessageCircle,
  },
];
