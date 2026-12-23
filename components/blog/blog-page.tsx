"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  GraduationCap,
  Search,
  Sparkles,
} from "lucide-react";
import { WHATSAPP_URL } from "@/components/landing/landing-data";
import {
  RegistrationDialog,
  SiteHeader,
} from "@/components/landing/landing-page";
import { SiteFooter } from "@/components/landing/site-footer";
import styles from "@/app/page.module.css";

const categories = [
  "Semua",
  "Tips Belajar",
  "Matematika SD-SMP-SMA",
  "Info Bimbel",
  "Parenting & Motivasi",
] as const;

type Category = (typeof categories)[number];

type Article = {
  title: string;
  excerpt: string;
  category: Exclude<Category, "Semua">;
  level: "SD" | "SMP" | "SMA" | "Semua jenjang";
  date: string;
  readTime: string;
  image: string;
  imageAlt: string;
};

const articles: Article[] = [
  {
    title: "Trik Cepat Kuasai Perkalian Dasar untuk Anak SD",
    excerpt:
      "Bantu si kecil memahami perkalian lewat pola sederhana, latihan ringan, dan cara belajar yang terasa seperti bermain.",
    category: "Matematika SD-SMP-SMA",
    level: "SD",
    date: "12 Agustus 2026",
    readTime: "5 menit baca",
    image: "/card/mtk.jpg",
    imageAlt: "Latihan matematika di kelas bimbingan belajar",
  },
  {
    title: "Persiapan Ujian Akhir Semester SMP Tanpa Stres",
    excerpt:
      "Susun jadwal belajar yang realistis dan temukan cara mengulang materi tanpa harus belajar semalaman.",
    category: "Tips Belajar",
    level: "SMP",
    date: "8 Agustus 2026",
    readTime: "6 menit baca",
    image: "/bimbel-2.jpg",
    imageAlt: "Siswa belajar dan mengerjakan latihan bersama",
  },
  {
    title: "Suasana Belajar Interaktif di Kelas Offline Miss Yuni",
    excerpt:
      "Belajar tatap muka memberi ruang untuk bertanya, berdiskusi, dan memahami pelajaran bersama teman.",
    category: "Info Bimbel",
    level: "Semua jenjang",
    date: "2 Agustus 2026",
    readTime: "4 menit baca",
    image: "/tutoring-classroom.jpg",
    imageAlt: "Suasana kelas bimbingan belajar tatap muka",
  },
  {
    title: "Memahami Persamaan Linear dengan Langkah yang Mudah",
    excerpt:
      "Kenali urutan dasar menyelesaikan persamaan linear dan cara mengecek kembali jawabanmu.",
    category: "Matematika SD-SMP-SMA",
    level: "SMP",
    date: "27 Juli 2026",
    readTime: "7 menit baca",
    image: "/bimbel-1.png",
    imageAlt: "Siswa berlatih menyelesaikan soal pelajaran",
  },
  {
    title: "Dampingi Anak Belajar: Hadir Tanpa Membuat Tertekan",
    excerpt:
      "Dukungan kecil dan obrolan yang hangat bisa membantu anak merasa lebih percaya diri menghadapi pelajaran.",
    category: "Parenting & Motivasi",
    level: "Semua jenjang",
    date: "20 Juli 2026",
    readTime: "5 menit baca",
    image: "/bimbel.png",
    imageAlt: "Pendampingan siswa saat belajar",
  },
  {
    title: "Belajar Konsisten untuk Persiapan Ujian SMA",
    excerpt:
      "Pecah target besar menjadi sesi singkat, kenali materi prioritas, dan sisihkan waktu untuk latihan soal.",
    category: "Tips Belajar",
    level: "SMA",
    date: "14 Juli 2026",
    readTime: "6 menit baca",
    image: "/tutoring-classroom.jpg",
    imageAlt: "Siswa SMA berdiskusi di kelas belajar",
  },
];

const featuredArticle = {
  title: "Cara Belajar Matematika yang Bikin Anak Lebih Percaya Diri",
  excerpt:
    "Matematika terasa lebih mudah saat anak memahami konsep, bukan sekadar menghafal rumus. Yuk, mulai dari langkah sederhana dan suasana belajar yang mendukung.",
  category: "Tips Belajar",
  date: "18 Agustus 2026",
  readTime: "6 menit baca",
};

const latestArticles = [
  { title: featuredArticle.title, image: "/tutoring-classroom.jpg" },
  ...articles,
].slice(0, 6);

const articlesPerPage = 4;

function ArticleCard({ article }: { article: Article }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[1.4rem] border border-slate-200/80 bg-white shadow-[0_3px_14px_rgba(15,38,77,0.035)] transition duration-300 hover:-translate-y-1.5 hover:border-blue-200 hover:shadow-[0_18px_42px_rgba(31,83,151,0.12)]">
      <Link
        href="#artikel"
        className="relative block aspect-[16/9] overflow-hidden bg-slate-100"
        aria-label={`Baca artikel: ${article.title}`}
      >
        <Image
          src={article.image}
          alt={article.imageAlt}
          fill
          sizes="(max-width: 720px) 100vw, (max-width: 1280px) 40vw, 30vw"
          className="object-cover transition duration-500 ease-out group-hover:scale-[1.045]"
        />
        <span className="absolute left-4 top-4 rounded-full border border-white/70 bg-white/90 px-3 py-1 text-[11px] font-bold tracking-wide text-blue-700 shadow-sm backdrop-blur">
          {article.level}
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-blue-700">
          <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
          {article.category}
        </div>
        <h3 className="text-[1.12rem] font-bold leading-snug tracking-[-0.025em] text-slate-900">
          <Link href="#artikel" className="transition-colors hover:text-blue-700">
            {article.title}
          </Link>
        </h3>
        <p className="mt-3 flex-1 text-sm leading-6 text-slate-600">
          {article.excerpt}
        </p>
        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
          <span className="flex items-center gap-1.5 text-xs text-slate-500">
            <CalendarDays size={14} aria-hidden="true" />
            {article.date}
          </span>
          <Link
            href="#artikel"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 transition-colors hover:text-blue-900"
          >
            Baca selengkapnya
            <ArrowRight
              size={14}
              aria-hidden="true"
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function BlogPage() {
  const [activeCategory, setActiveCategory] = useState<Category>("Semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [registrationOpen, setRegistrationOpen] = useState(false);

  const filteredArticles = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase("id");
    return articles.filter((article) => {
      const matchesCategory =
        activeCategory === "Semua" || article.category === activeCategory;
      const searchableText =
        `${article.title} ${article.excerpt} ${article.category} ${article.level}`.toLocaleLowerCase(
          "id",
        );
      return matchesCategory && (!query || searchableText.includes(query));
    });
  }, [activeCategory, searchQuery]);

  const pageCount = Math.ceil(filteredArticles.length / articlesPerPage);
  const visibleArticles = filteredArticles.slice(
    (currentPage - 1) * articlesPerPage,
    currentPage * articlesPerPage,
  );

  function updateCategory(category: Category) {
    setActiveCategory(category);
    setCurrentPage(1);
  }

  function updateSearch(value: string) {
    setSearchQuery(value);
    setCurrentPage(1);
  }

  return (
    <main className={`${styles.page} min-h-screen bg-white text-slate-900`}>
      <SiteHeader
        onRegister={() => setRegistrationOpen(true)}
        activePage="blog"
      />

      <section className="relative isolate overflow-hidden bg-[#0b1c42]">
        <Image
          src="/tentang/profile-page.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="pointer-events-none absolute inset-0 z-0 object-cover object-center"
        />
        <div className="pointer-events-none absolute inset-0 z-0 bg-linear-to-br from-[#0b1c42]/75 via-[#102c58]/70 to-[#173969]/80" />
        <div className="pointer-events-none absolute -right-36 -top-56 z-0 size-136 rounded-full bg-blue-300/10 blur-3xl" />
        <div className="pointer-events-none absolute -left-36 -bottom-72 z-0 size-120 rounded-full bg-sky-300/10 blur-3xl" />
        <div className="relative z-10 mx-auto max-w-7xl px-5 pb-12 pt-14 sm:px-8 sm:pb-16 sm:pt-20 lg:pt-24">
          <div className="mx-auto max-w-3xl text-center">
            <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-bold text-blue-50 shadow-sm backdrop-blur-sm">
              <Sparkles size={14} aria-hidden="true" />
              RUANG BELAJAR MISS YUNI
            </span>
            <h1 className="text-balance text-4xl font-extrabold leading-[1.08] tracking-[-0.055em] text-white sm:text-5xl lg:text-[3.65rem]">
              Wawasan Belajar &amp; Tips Akademik{" "}
              <span className="text-sky-300">Miss Yuni</span>
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-pretty text-base leading-7 text-blue-50/90 sm:text-lg sm:leading-8">
              Temukan artikel edukasi, trik mengerjakan soal matematika dan
              pelajaran sekolah, serta cerita kegiatan bimbingan belajar offline.
            </p>
          </div>

          <div className="mx-auto mt-9 max-w-2xl">
            <label
              htmlFor="blog-search"
              className="group flex h-14 items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 shadow-[0_10px_30px_rgba(40,84,143,0.07)] transition focus-within:border-blue-300 focus-within:shadow-[0_0_0_4px_rgba(44,113,214,0.10),0_10px_30px_rgba(40,84,143,0.07)]"
            >
              <Search
                size={19}
                aria-hidden="true"
                className="shrink-0 text-slate-400 transition-colors group-focus-within:text-blue-600"
              />
              <input
                id="blog-search"
                type="search"
                value={searchQuery}
                onChange={(event) => updateSearch(event.target.value)}
                placeholder="Cari tips belajar, matematika, dan lainnya..."
                className="h-full min-w-0 flex-1 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400 sm:text-base"
              />
              <span className="hidden rounded-lg bg-slate-50 px-2 py-1 text-[10px] font-semibold text-slate-400 sm:inline">
                CARI
              </span>
            </label>
          </div>

          <div
            className="mx-auto mt-5 flex max-w-5xl flex-wrap items-center justify-center gap-2"
            aria-label="Filter kategori artikel"
          >
            {categories.map((category) => {
              const isActive = category === activeCategory;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => updateCategory(category)}
                  className={`rounded-full border px-4 py-2 text-xs font-semibold transition duration-200 sm:text-sm ${
                    isActive
                      ? "border-blue-600 bg-blue-600 text-white shadow-[0_4px_12px_rgba(44,113,214,0.2)]"
                      : "border-white/30 bg-white/90 text-slate-700 hover:border-white hover:bg-white hover:text-blue-700"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
          <p className="mt-4 text-center text-xs text-blue-100/80">
            Tips praktis untuk perjalanan belajar yang lebih menyenangkan
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-blue-700">
              Pilihan editor
            </p>
            <h2 className="text-2xl font-extrabold tracking-[-0.04em] text-slate-950 sm:text-3xl">
              Artikel pilihan minggu ini
            </h2>
          </div>
          <span className="hidden items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 sm:inline-flex">
            <Sparkles size={13} aria-hidden="true" />
            Baca &amp; bertumbuh
          </span>
        </div>
        <article className="group grid overflow-hidden rounded-[1.7rem] border border-slate-200/80 bg-white shadow-[0_8px_28px_rgba(20,54,102,0.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_20px_48px_rgba(20,54,102,0.12)] lg:grid-cols-[1.05fr_0.95fr]">
          <Link
            href="#artikel"
            className="relative block min-h-62.5 overflow-hidden bg-blue-50 sm:min-h-82.5 lg:min-h-97.5"
            aria-label={`Baca artikel: ${featuredArticle.title}`}
          >
            <Image
              src="/tutoring-classroom.jpg"
              alt="Miss Yuni mendampingi siswa belajar di kelas offline"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 55vw"
              className="object-cover transition duration-700 ease-out group-hover:scale-[1.035]"
            />
            <div className="absolute inset-0 bg-linear-to-t from-slate-950/25 via-transparent to-transparent" />
            <span className="absolute bottom-5 left-5 inline-flex items-center gap-2 rounded-full border border-white/60 bg-white/90 px-3.5 py-2 text-xs font-bold text-blue-700 shadow-sm backdrop-blur">
              <BookOpen size={14} aria-hidden="true" />
              Belajar lebih percaya diri
            </span>
          </Link>
          <div className="flex flex-col justify-center p-6 sm:p-9 lg:p-11">
            <span className="mb-5 w-fit rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">
              {featuredArticle.category}
            </span>
            <h3 className="max-w-xl text-2xl font-extrabold leading-tight tracking-[-0.045em] text-slate-950 sm:text-3xl lg:text-[2.1rem]">
              {featuredArticle.title}
            </h3>
            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
              {featuredArticle.excerpt}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-full bg-blue-100 text-sm font-extrabold text-blue-700">
                  MY
                </span>
                <span>
                  <span className="block text-sm font-bold text-slate-800">
                    Miss Yuni
                  </span>
                  <span className="block text-xs text-slate-500">Pengajar</span>
                </span>
              </div>
              <span className="hidden h-8 w-px bg-slate-200 sm:block" />
              <span className="flex items-center gap-1.5 text-xs text-slate-500">
                <CalendarDays size={14} aria-hidden="true" />
                {featuredArticle.date}
              </span>
              <span className="flex items-center gap-1.5 text-xs text-slate-500">
                <Clock3 size={14} aria-hidden="true" />
                {featuredArticle.readTime}
              </span>
            </div>
            <Link
              href="#artikel"
              className="mt-7 inline-flex w-fit items-center gap-2 rounded-full bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-[0_6px_16px_rgba(44,113,214,0.2)] transition hover:gap-3 hover:bg-blue-700"
            >
              Baca artikel
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </article>
      </section>

      <section
        id="artikel"
        className="scroll-mt-24 bg-[#f8fafc] py-14 sm:py-16"
      >
        <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-8">
          <div className="min-w-0">
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-blue-700">
                  Jurnal belajar
                </p>
                <h2 className="text-2xl font-extrabold tracking-[-0.04em] text-slate-950 sm:text-3xl">
                  Temukan bacaan untukmu
                </h2>
              </div>
              <p className="text-sm text-slate-500">
                {filteredArticles.length} artikel
                {activeCategory !== "Semua" ? ` · ${activeCategory}` : ""}
              </p>
            </div>

            {visibleArticles.length > 0 ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:gap-6">
                {visibleArticles.map((article) => (
                  <ArticleCard key={article.title} article={article} />
                ))}
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-blue-50 text-blue-600">
                  <Search size={20} aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-lg font-bold text-slate-900">
                  Artikel belum ditemukan
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  Coba kata kunci atau kategori yang berbeda.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    updateSearch("");
                    updateCategory("Semua");
                  }}
                  className="mt-5 text-sm font-bold text-blue-700 hover:text-blue-900"
                >
                  Hapus pencarian dan filter
                </button>
              </div>
            )}

            {pageCount > 1 && (
              <nav
                className="mt-10 flex items-center justify-center gap-2"
                aria-label="Navigasi halaman artikel"
              >
                <button
                  type="button"
                  aria-label="Halaman sebelumnya"
                  disabled={currentPage === 1}
                  onClick={() =>
                    setCurrentPage((page) => Math.max(1, page - 1))
                  }
                  className="grid size-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-blue-200 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={17} aria-hidden="true" />
                </button>
                {Array.from(
                  { length: pageCount },
                  (_, index) => index + 1,
                ).map((page) => (
                  <button
                    key={page}
                    type="button"
                    aria-label={`Halaman ${page}`}
                    aria-current={page === currentPage ? "page" : undefined}
                    onClick={() => setCurrentPage(page)}
                    className={`grid size-10 place-items-center rounded-xl border text-sm font-bold transition ${
                      page === currentPage
                        ? "border-blue-600 bg-blue-600 text-white shadow-[0_4px_12px_rgba(44,113,214,0.2)]"
                        : "border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:text-blue-700"
                    }`}
                  >
                    {page}
                  </button>
                ))}
                <button
                  type="button"
                  aria-label="Halaman berikutnya"
                  disabled={currentPage === pageCount}
                  onClick={() =>
                    setCurrentPage((page) => Math.min(pageCount, page + 1))
                  }
                  className="grid size-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-blue-200 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight size={17} aria-hidden="true" />
                </button>
              </nav>
            )}
          </div>

          <aside className="lg:pt-1" aria-labelledby="latest-posts-heading">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_3px_14px_rgba(15,38,77,0.035)] sm:p-6">
              <h2
                id="latest-posts-heading"
                className="border-b border-slate-100 pb-4 text-lg font-extrabold tracking-[-0.03em] text-slate-900"
              >
                Latest Post
              </h2>
              <ul className="divide-y divide-slate-100">
                {latestArticles.map((article) => (
                  <li
                    key={article.title}
                    className="py-3.5 first:pt-4 last:pb-0"
                  >
                    <Link
                      href="#artikel"
                      className="group flex items-center gap-3"
                    >
                      <span className="relative block size-17 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                        <Image
                          src={article.image}
                          alt=""
                          fill
                          sizes="68px"
                          className="object-cover transition duration-300 group-hover:scale-105"
                        />
                      </span>
                      <span className="line-clamp-3 text-sm font-bold leading-snug text-slate-800 transition-colors group-hover:text-blue-700">
                        {article.title}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
        <div className="relative isolate overflow-hidden rounded-[1.8rem] bg-linear-to-br from-[#2c71d6] via-[#2366c1] to-[#1e56a0] px-6 py-10 text-white shadow-[0_18px_46px_rgba(30,86,160,0.24)] sm:px-10 sm:py-12 lg:px-14">
          <div className="pointer-events-none absolute -right-10 -top-28 -z-10 size-80 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-4 -top-20 -z-10 size-64 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-36 left-[45%] -z-10 size-72 rounded-full bg-white/6 blur-2xl" />
          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold text-blue-50">
                <GraduationCap size={15} aria-hidden="true" />
                BELAJAR BERSAMA MISS YUNI
              </span>
              <h2 className="text-balance text-2xl font-extrabold leading-tight tracking-[-0.04em] sm:text-3xl lg:text-[2.6rem]">
                Siap belajar lebih terarah?
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-blue-50/90 sm:text-base sm:leading-7">
                Diskusikan kebutuhan belajar anak dan temukan kelas tatap muka
                yang sesuai untuk jenjang SD, SMP, maupun SMA.
              </p>
            </div>
            <a
              href={`${WHATSAPP_URL}?text=${encodeURIComponent("Halo Miss Yuni, saya ingin konsultasi dan mendaftar kelas bimbingan belajar offline.")}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-center text-sm font-extrabold text-blue-700 shadow-lg transition hover:-translate-y-0.5 hover:bg-blue-50 hover:shadow-xl sm:px-6"
            >
              Daftar Konsultasi &amp; Kelas Offline
              <ArrowUpRight size={17} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      <SiteFooter />
      <RegistrationDialog
        open={registrationOpen}
        onOpenChange={setRegistrationOpen}
        selectedProgram=""
      />
    </main>
  );
}
