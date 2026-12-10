"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Menu,
  MessageCircle,
  MapPin,
  Quote,
  Star,
  Users,
  X,
} from "lucide-react";
import { useReducedMotion } from "motion/react";
import { Accordion } from "@/components/arc/accordion/accordion";
import { Button } from "@/components/arc/button/button";
import { Card } from "@/components/arc/card/card";
import {
  Dialog,
  DialogContent,
} from "@/components/arc/dialog/dialog";
import { Input } from "@/components/arc/input/input";
import {
  advantages,
  EMAIL_DISPLAY,
  impactStats,
  locationDetails,
  programs,
  questions,
  schedules,
  testimonials,
  WHATSAPP_DISPLAY,
  WHATSAPP_URL,
  type Program,
} from "./landing-data";
import styles from "../../app/page.module.css";

const navigation = [
  { label: "Beranda", href: "/#beranda" },
  { label: "Tentang", href: "/tentang" },
  { label: "Blog", href: "#"},
  { label: "FAQ", href: "/#faq" },
  { label: "Kontak", href: "/#kontak" },
];

function whatsappLink(message: string) {
  return `${WHATSAPP_URL}?text=${encodeURIComponent(message)}`;
}

function WhatsAppLink({
  children,
  className,
  message = "Halo Bimbel Mandiri Miss Yuni, saya ingin bertanya tentang bimbingan belajar tatap muka.",
}: {
  children: React.ReactNode;
  className?: string;
  message?: string;
}) {
  return (
    <a
      className={className}
      href={whatsappLink(message)}
      target="_blank"
      rel="noreferrer"
    >
      {children}
    </a>
  );
}

export function SiteHeader({
  onRegister,
  activePage = "home",
}: {
  onRegister: () => void;
  activePage?: "home" | "about";
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <Link
          href="/#beranda"
          className={styles.brand}
          aria-label="Bimbel Mandiri Miss Yuni — Beranda"
          onClick={closeMenu}
        >
          <Image
            src="/bimbel-1.png"
            alt="Logo Bimbel Mandiri Miss Yuni"
            fill
            sizes="(max-width: 700px) 162px, 190px"
            priority
          />
        </Link>

        <nav
          id="site-navigation"
          className={`${styles.navigation} ${menuOpen ? styles.navigationOpen : ""}`}
          aria-label="Navigasi utama"
        >
          {navigation.map((item) => {
            const isActive =
              (activePage === "home" && item.href === "/#beranda") ||
              (activePage === "about" && item.href === "/tentang");

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMenu}
                aria-current={isActive ? "page" : undefined}
              >
                {item.label}
              </Link>
            );
          })}
          <Button
            className={styles.mobileRegister}
            size="sm"
            type="button"
            onClick={() => {
              closeMenu();
              onRegister();
            }}
          >
            Daftar Sekarang <ArrowRight size={15} aria-hidden="true" />
          </Button>
        </nav>

        <Button
          className={styles.desktopRegister}
          size="sm"
          type="button"
          onClick={onRegister}
        >
          Daftar Sekarang <ArrowRight size={15} aria-hidden="true" />
        </Button>

        <Button
          className={styles.menuToggle}
          type="button"
          size="sm"
          variant="ghost"
          aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
          aria-expanded={menuOpen}
          aria-controls="site-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </Button>
      </div>
    </header>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
  centered = false,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  centered?: boolean;
}) {
  return (
    <div className={`${styles.sectionHeading} ${centered ? styles.centered : ""}`}>
      <p className={styles.eyebrow}>{eyebrow}</p>
      <h2>{title}</h2>
      {description ? <p className={styles.sectionDescription}>{description}</p> : null}
    </div>
  );
}

function Hero({ onRegister }: { onRegister: () => void }) {
  return (
    <section className={styles.hero} id="beranda">
      <div className={styles.heroInner}>
        <div className={styles.heroCopy}>
          <p className={styles.heroPill}>
            <span className={styles.liveDot} />
            Bimbingan belajar offline · tatap muka
          </p>
          <h1>
            Belajar dengan nyaman.
            <span> Bertumbuh dengan percaya diri.</span>
          </h1>
          <p className={styles.heroDescription}>
            Pendampingan belajar yang lebih dekat untuk siswa SD, SMP, dan SMA —
            bersama Bimbel Mandiri Miss Yuni.
          </p>
          <div className={styles.heroActions}>
            <Button type="button" size="lg" onClick={onRegister}>
              Daftar Sekarang <ArrowRight size={17} aria-hidden="true" />
            </Button>
            <WhatsAppLink className={styles.whatsappButton}>
              <MessageCircle size={17} aria-hidden="true" />
              Hubungi WhatsApp
            </WhatsAppLink>
          </div>
          <p className={styles.heroFootnote}>
            <MapPinIcon /> Belajar langsung bersama pengajar
          </p>
        </div>

        <div className={styles.heroArtwork} aria-label="Foto kegiatan belajar di kelas">
          <div className={styles.artHalo} />
          <div className={styles.artSparkle} aria-hidden="true">✦</div>
          <div className={styles.artCard}>
            <div className={styles.artTopline}>
              <span className={styles.artBookIcon}><BookOpen size={22} /></span>
              <span className={styles.artBadge}>RUANG BELAJAR</span>
            </div>
            <p className={styles.artKicker}>LANGKAH KECIL, HASIL BERARTI</p>
            <h2>Belajar bareng, lebih mengerti.</h2>
            <div className={styles.artLesson}>
              <div className={styles.lessonIllustration}>
                <Image
                  src="/tutoring-classroom.jpg"
                  alt="Guru mengajar siswa di kelas bimbingan belajar"
                  fill
                  sizes="(max-width: 640px) 85vw, 360px"
                  className={styles.lessonPhoto}
                />
              </div>
              <div className={styles.lessonCaption}>
                <span className={styles.lessonCheck}><Check size={13} /></span>
                <span>
                  <strong>Suasana suportif</strong>
                  <small>Ruang untuk bertanya</small>
                </span>
              </div>
            </div>
            <div className={styles.artProgress}>
              <span>Materi dipahami</span>
              <span className={styles.progressDots}><i /><i /><i /><i /></span>
            </div>
          </div>
          <div className={styles.floatingNote}>
            <GraduationCap size={21} aria-hidden="true" />
            <span><strong>Belajar tatap muka</strong><small>Didampingi Miss Yuni</small></span>
          </div>
          <span className={styles.artCircle} aria-hidden="true" />
        </div>
      </div>
      <a className={styles.scrollCue} href="#statistik" aria-label="Lihat statistik bimbel">
        <ArrowDown size={16} aria-hidden="true" />
      </a>
    </section>
  );
}

export function AboutProfile() {
  return (
    <section className={styles.aboutSection} id="tentang">
      <div className={styles.aboutVisual}>
        <div className={styles.aboutFrame}>
          <div className={styles.aboutIllustration} aria-hidden="true">
            <div className={styles.aboutWindow}><span /><span /><span /></div>
            <div className={styles.aboutBooks}><i /><i /><i /></div>
            <div className={styles.aboutDesk} />
            <div className={styles.aboutPerson}>
              <span className={styles.personHair} />
              <span className={styles.personFace} />
              <span className={styles.personBody} />
              <span className={styles.personArm} />
            </div>
            <div className={styles.aboutStudent}>
              <span className={styles.studentHead} />
              <span className={styles.studentBody} />
            </div>
            <span className={styles.aboutPlant}><i /><i /><i /></span>
          </div>
          <span className={styles.aboutSticker}><Star size={15} fill="currentColor" /> Belajar dengan hati</span>
        </div>
      </div>
      <div className={styles.aboutCopy}>
        <p className={styles.eyebrow}>Tentang kami</p>
        <h2>Bimbingan dekat, proses belajar yang lebih berarti.</h2>
        <p>
          Bimbel Mandiri Miss Yuni adalah bimbingan belajar offline untuk
          mendampingi siswa dalam memahami pelajaran sekolah. Kami mengutamakan
          suasana belajar yang nyaman, penjelasan yang mudah diikuti, dan
          komunikasi terbuka dengan orang tua.
        </p>
        <p>
          Bersama pengajar Miss Yuni, siswa dapat belajar sesuai jenjang dan
          kebutuhan. Informasi pengalaman, kualifikasi, dan profil lengkap
          pengajar dapat ditambahkan setelah dikonfirmasi.
        </p>
        <Link className={styles.inlineLink} href="/#program">
          Kenali program belajar <ChevronRight size={17} />
        </Link>
      </div>
    </section>
  );
}

function ProgramCard({
  program,
  onRegister,
}: {
  program: Program;
  onRegister: (name: string) => void;
}) {
  const ProgramIcon = program.icon;

  return (
    <Card
      className={styles.programCard}
      title={program.name}
      description={program.description}
      media={
        program.image ? (
          <div className={`${styles.programArtwork} ${styles.programArtworkPhoto}`}>
            <Image
              src={program.image.src}
              alt={program.image.alt}
              fill
              sizes="(max-width: 640px) 85vw, (max-width: 850px) 50vw, 360px"
              className={styles.programPhoto}
            />
          </div>
        ) : (
          <div className={`${styles.programArtwork} ${styles[program.tone]}`} aria-hidden="true">
            <span className={styles.programIcon}><ProgramIcon size={25} strokeWidth={1.8} /></span>
            <span className={styles.programAudience}>{program.audience}</span>
            <span className={styles.programArtLines}><i /><i /><i /></span>
          </div>
        )
      }
      meta={program.audience}
      status="Kelas tatap muka"
      action={
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className={styles.programInquiryButton}
          onClick={() => onRegister(program.name)}
          aria-label={`Daftar ${program.name}`}
        >
          Tanya kelas <ArrowRight size={14} aria-hidden="true" />
        </Button>
      }
      details={
        <div className={styles.programDetails}>
          <p>{program.description}</p>
          <p><strong>Jenjang:</strong> {program.audience}</p>
          <p><strong>Format:</strong> Belajar offline/tatap muka.</p>
          <p>Jadwal dan biaya dikonfirmasi langsung sebelum pendaftaran.</p>
          <Button type="button" onClick={() => onRegister(program.name)}>
            Daftar program ini <ArrowRight size={15} aria-hidden="true" />
          </Button>
        </div>
      }
    />
  );
}

// Komponen untuk menampilkan daftar program belajar

function Programs({ onRegister }: { onRegister: (name: string) => void }) {
  const carouselRef = useRef<HTMLDivElement>(null);
  const [carouselState, setCarouselState] = useState({
    activeIndex: 0,
    pageCount: programs.length,
    canScrollPrevious: false,
    canScrollNext: true,
  });
  const reducedMotion = useReducedMotion() ?? false;

  const updateCarouselState = useCallback(() => {
    const carousel = carouselRef.current;
    if (!carousel) return;

    const maxScroll = carousel.scrollWidth - carousel.clientWidth;
    const carouselLeft = carousel.getBoundingClientRect().left;
    const slides = Array.from(carousel.children).filter(
      (slide): slide is HTMLElement => slide instanceof HTMLElement,
    );
    const slideWidth = slides[0]?.getBoundingClientRect().width ?? carousel.clientWidth;
    const gap = Number.parseFloat(getComputedStyle(carousel).columnGap) || 0;
    const visibleSlides = Math.max(
      1,
      Math.floor((carousel.clientWidth + gap) / (slideWidth + gap)),
    );
    const pageCount = Math.max(1, slides.length - visibleSlides + 1);
    const activeIndex = slides.reduce(
      (closestIndex, slide, index) => {
        const distance = Math.abs(slide.getBoundingClientRect().left - carouselLeft);
        return distance < closestIndex.distance
          ? { index, distance }
          : closestIndex;
      },
      { index: 0, distance: Number.POSITIVE_INFINITY },
    ).index;
    const currentIndex = Math.min(activeIndex, pageCount - 1);
    const canScrollPrevious = carousel.scrollLeft > 1;
    const canScrollNext = carousel.scrollLeft < maxScroll - 1;

    setCarouselState((current) => {
      if (
        current.activeIndex === currentIndex &&
        current.pageCount === pageCount &&
        current.canScrollPrevious === canScrollPrevious &&
        current.canScrollNext === canScrollNext
      ) {
        return current;
      }

      return { activeIndex: currentIndex, pageCount, canScrollPrevious, canScrollNext };
    });
  }, []);

  useEffect(() => {
    const carousel = carouselRef.current;
    if (!carousel) return;

    const resizeObserver =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(updateCarouselState);

    resizeObserver?.observe(carousel);
    carousel.addEventListener("scroll", updateCarouselState, { passive: true });
    window.addEventListener("resize", updateCarouselState);
    updateCarouselState();

    return () => {
      resizeObserver?.disconnect();
      carousel.removeEventListener("scroll", updateCarouselState);
      window.removeEventListener("resize", updateCarouselState);
    };
  }, [updateCarouselState]);

  function scrollToSlide(index: number) {
    const carousel = carouselRef.current;
    const slide = carousel?.children[index];
    if (!carousel || !(slide instanceof HTMLElement)) return;

    carousel.scrollTo({
      left: slide.offsetLeft,
      behavior: reducedMotion ? "instant" : "smooth",
    });
  }

  return (
    <section className={styles.programSection} id="program">
      <SectionHeading
        eyebrow="Program belajar"
        title="Temukan kelas yang sesuai kebutuhan."
        description="Pendampingan langsung untuk jenjang sekolah dan mata pelajaran pilihan."
        centered
      />
      <div className={styles.programCarouselToolbar}>
        <p className={styles.programCarouselHint}>Geser untuk melihat semua kelas</p>
        <div
          className={styles.programCarouselControls}
          role="group"
          aria-label="Navigasi program"
        >
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className={styles.programCarouselButton}
            aria-label="Program sebelumnya"
            disabled={!carouselState.canScrollPrevious}
            onClick={() => scrollToSlide(carouselState.activeIndex - 1)}
          >
            <ChevronLeft size={18} aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className={styles.programCarouselButton}
            aria-label="Program berikutnya"
            disabled={!carouselState.canScrollNext}
            onClick={() => scrollToSlide(carouselState.activeIndex + 1)}
          >
            <ChevronRight size={18} aria-hidden="true" />
          </Button>
        </div>
      </div>
      <div
        className={styles.programCarousel}
        ref={carouselRef}
        role="region"
        aria-label="Program belajar"
        aria-roledescription="carousel"
      >
        {programs.map((program, index) => (
          <div
            className={styles.programSlide}
            key={program.name}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} dari ${programs.length}: ${program.name}`}
          >
            <ProgramCard program={program} onRegister={onRegister} />
          </div>
        ))}
      </div>
      <div className={styles.programCarouselDots} aria-label="Pilih program">
        {Array.from({ length: carouselState.pageCount }, (_, index) => (
          <button
            className={styles.programCarouselDot}
            type="button"
            key={index}
            aria-label={`Tampilkan program mulai dari ${programs[index].name}`}
            aria-current={carouselState.activeIndex === index ? "true" : undefined}
            onClick={() => scrollToSlide(index)}
          />
        ))}
      </div>
      <p className={styles.placeholderNote}>
        Ketersediaan kelas, materi, jadwal, dan biaya dapat berubah. Silakan konfirmasi sebelum mendaftar.
      </p>
    </section>
  );
}

// Komponen untuk menampilkan keunggulan
function Advantages() {
  return (
    <section className={styles.advantageSection} id="keunggulan">
      <SectionHeading
        eyebrow="Kenapa Bimbel Mandiri?"
        title="Ruang belajar yang mendukung setiap langkah."
        description="Fokus pada proses belajar yang lebih dekat, nyaman, dan terarah."
        centered
      />
      <div className={styles.advantageGrid}>
        {advantages.map((advantage, index) => {
          const AdvantageIcon = advantage.icon;

          return (
            <article className={styles.advantageItem} key={advantage.title}>
              <span className={`${styles.advantageIcon} ${index % 2 === 1 ? styles.iconWarm : ""}`}>
                <AdvantageIcon size={22} strokeWidth={1.8} aria-hidden="true" />
              </span>
              <div>
                <h3>{advantage.title}</h3>
                <p>{advantage.description}</p>
              </div>
            </article>
          );
        })}
      </div>
      <p className={styles.placeholderNote}>
        Informasi tentang jumlah siswa per kelas dan pengalaman pengajar perlu dikonfirmasi oleh pengelola.
      </p>
    </section>
  );
}

const teacherProfiles = [
  {
    name: "Miss Yuni",
    role: "Pengajar utama",
    specialties: ["Pendampingan SD, SMP, dan SMA", "Belajar tatap muka", "Pendampingan sesuai kebutuhan siswa"],
    icon: GraduationCap,
    image: undefined,
  },
  {
    name: "Mr. Alex",
    role: "Guru bahasa inggris",
    specialties: ["Pendampingan mata pelajaran", "Belajar tatap muka", "Dukungan sesuai kebutuhan kelas"],
    icon: Users,
    image: "/card/MrAlex.png",
  },
];

function TeacherTeam() {
  return (
    <section className={styles.teacherSection} id="pengajar">
      <SectionHeading
        eyebrow="Tim pengajar"
        title="Belajar didampingi dengan sepenuh perhatian."
        description="Kenali pengajar yang mendampingi proses belajar siswa di Bimbel Mandiri Miss Yuni."
        centered
      />
      <div className={styles.teacherGrid}>
        {teacherProfiles.map((teacher) => {
          const TeacherIcon = teacher.icon;

          return (
            <article className={styles.teacherCard} key={teacher.name}>
              <div
                className={`${styles.teacherVisual} ${
                  teacher.image ? styles.teacherVisualPhoto : ""
                }`}
                aria-hidden={teacher.image ? undefined : true}
              >
                {teacher.image ? (
                  <Image
                    src={teacher.image}
                    alt={`${teacher.name}, ${teacher.role}`}
                    fill
                    sizes="(max-width: 640px) 90vw, (max-width: 850px) 45vw, 490px"
                    className={styles.teacherPhoto}
                  />
                ) : (
                  <>
                    <span className={styles.teacherVisualRing} />
                    <span className={styles.teacherVisualIcon}>
                      <TeacherIcon size={43} strokeWidth={1.7} />
                    </span>
                  </>
                )}
              </div>
              <div className={styles.teacherProfile}>
                <h3>{teacher.name}</h3>
                <p className={styles.teacherRole}>{teacher.role}</p>
                <div className={styles.teacherDivider} />
                <p className={styles.teacherAchievementsTitle}>Fokus pendampingan</p>
                <ul className={styles.teacherAchievements}>
                  {teacher.specialties.map((specialty) => (
                    <li key={specialty}>
                      <span><Check size={14} strokeWidth={3} aria-hidden="true" /></span>
                      {specialty}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function Schedule({ onRegister }: { onRegister: () => void }) {
  return (
    <section className={styles.scheduleSection} id="jadwal">
      <div className={styles.scheduleIntro}>
        <p className={styles.eyebrow}>Jadwal belajar</p>
        <h2>Atur waktu belajar bersama kami.</h2>
        <p>
          Jam dan hari kelas masih berupa placeholder. Hubungi pengelola untuk
          mendapatkan jadwal terbaru dan mencocokkannya dengan waktu siswa.
        </p>
        <Button
          type="button"
          variant="secondary"
          className={styles.scheduleInquiryButton}
          onClick={onRegister}
        >
          Tanyakan jadwal <ArrowRight size={15} aria-hidden="true" />
        </Button>
      </div>
      <div className={styles.scheduleTableWrap}>
        <table className={styles.scheduleTable}>
          <thead>
            <tr><th>Program</th><th>Hari</th><th>Waktu</th></tr>
          </thead>
          <tbody>
            {schedules.map((schedule) => (
              <tr key={schedule.program}>
                <th scope="row">{schedule.program}</th>
                <td>{schedule.days}</td>
                <td>{schedule.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className={styles.tableNote}>Jadwal di atas merupakan jadwal kelas yang telah dikonfirmasi dan dapat dijadikan acuan bagi peserta.</p>
      </div>
    </section>
  );
}

function Testimonials() {
  return (
    <section className={styles.testimonialSection} id="testimoni">
      <SectionHeading
        eyebrow="Cerita dari keluarga bimbel"
        title="Setiap langkah belajar punya cerita."
        description="Pendapat dan pengalaman nyata dari pengguna setelah menggunakan layanan kami."
        centered
      />
      <div className={styles.testimonialGrid}>
        {testimonials.map((testimonial) => (
          <article className={styles.testimonialCard} key={testimonial.name + testimonial.context}>
            <span className={styles.quoteIcon}><Quote size={22} fill="currentColor" /></span>
            <div className={styles.stars} aria-label="Contoh tampilan bintang, bukan penilaian asli">
              {Array.from({ length: 5 }, (_, index) => <Star key={index} size={14} fill="currentColor" />)}
            </div>
            <p className={styles.testimonialQuote}>“{testimonial.quote}”</p>
            <div className={styles.testimonialPerson}>
              <span className={styles.avatarPlaceholder} aria-hidden="true"><GraduationCap size={19} /></span>
              <span><strong>{testimonial.name}</strong><small>{testimonial.context}</small></span>
            </div>
            <span className={styles.testimonialLabel}>{testimonial.date}</span>
          </article>
        ))}
      </div>
    </section>
  );
}

function Location() {
  return (
    <section className={styles.locationSection} id="kontak">
      <div className={styles.locationInfo}>
        <p className={styles.eyebrow}>Lokasi & kontak</p>
        <h2>Yuk, berkenalan langsung.</h2>
        <p className={styles.locationDescription}>
          Kami menantikan cerita dan kebutuhan belajar keluarga Anda.
          Hubungi kami untuk informasi lokasi bimbingan tatap muka.
        </p>
        <div className={styles.contactList}>
          {locationDetails.map((detail) => {
            const DetailIcon = detail.icon;
            return (
              <div className={styles.contactItem} key={detail.label}>
                <span><DetailIcon size={19} aria-hidden="true" /></span>
                <div><small>{detail.label}</small><strong>{detail.value}</strong></div>
              </div>
            );
          })}
        </div>
        <WhatsAppLink className={styles.locationWhatsapp}>
          <MessageCircle size={17} aria-hidden="true" /> Chat melalui WhatsApp
        </WhatsAppLink>
      </div>
      <div className={styles.mapCard}>
        <iframe
          title="Peta Google Maps — alamat Bimbel Mandiri Miss Yuni belum dikonfirmasi"
          src="https://www.google.com/maps?q=Bimbel%20Mandiri%20Miss%20Yuni%20alamat%20placeholder%20Indonesia&output=embed"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
        <div className={styles.mapNote}>
          <MapPinIcon />
          <span>Lokasi peta akan diperbarui setelah alamat lengkap dikonfirmasi.</span>
        </div>
      </div>
    </section>
  );
}

function FAQ({ onRegister }: { onRegister: () => void }) {
  return (
    <section className={styles.faqSection} id="faq">
      <div className={styles.faqIntro}>
        <p className={styles.eyebrow}>Pertanyaan umum</p>
        <h2>Ada yang ingin ditanyakan?</h2>
        <p>Informasi biaya, program, dan jadwal bisa dikonfirmasi langsung.</p>
        <Button
          type="button"
          variant="secondary"
          className={styles.faqInquiryButton}
          onClick={onRegister}
        >
          Tanya pengelola <ArrowRight size={15} aria-hidden="true" />
        </Button>
      </div>
      <Accordion items={questions} size="lg" defaultOpen={-1} />
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerMain}>
        <div className={styles.footerIdentity}>
          <Link href="/#beranda" className={styles.footerBrand}>
            <span className={styles.footerBrandMark}>
              <BookOpen size={22} aria-hidden="true" />
            </span>
            <span>Bimbel Mandiri</span>
          </Link>
          <Link href="/admin/login" className={styles.footerOwnerLink}>
            Miss Yuni <ArrowRight size={13} aria-hidden="true" />
          </Link>
        </div>
        <p>Bimbingan belajar offline yang dekat, nyaman, dan mendukung proses belajar siswa.</p>
        <WhatsAppLink className={styles.footerWhatsapp}>
          <MessageCircle size={17} aria-hidden="true" />
          WhatsApp: {WHATSAPP_DISPLAY}
        </WhatsAppLink>
      </div>
      <div className={styles.footerLinks}>
        <h2>Navigasi</h2>
        {navigation.slice(0, 6).map((item) => (
          <Link href={item.href} key={item.href}>{item.label}</Link>
        ))}
      </div>
      <div className={styles.footerLinks}>
        <h2>Hubungi kami</h2>
        <span>Email: {EMAIL_DISPLAY}</span>
        <span>Jadwal: <Link href="/#jadwal">08.00 - 21.00 WIB</Link></span>     
        <span>Alamat: <Link href="/#kontak">Jl. Taman Raya Tahap 3 blok .HE No.23, RT.003/RW.024, Belian, Kec. Batam Kota, Kota Batam, Kepulauan Riau 29464</Link>
        </span>
      </div>
      <div className={styles.footerBottom}>
        <span>© Bimbel Mandiri Miss Yuni.</span>
        <Link href="/#beranda">Kembali ke atas ↑</Link>
      </div>
    </footer>
  );
}

// Dialog untuk pendaftaran
export function RegistrationDialog({
  open,
  onOpenChange,
  selectedProgram,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedProgram: string;
}) {
  const [submitted, setSubmitted] = useState(false);

  function submitRegistration(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const grade = String(formData.get("grade") ?? "").trim();
    const program = String(formData.get("program") ?? selectedProgram).trim();
    const phone = String(formData.get("phone") ?? "").trim();
    const message = [
      "Halo Bimbel Mandiri Miss Yuni, saya ingin mendaftar bimbingan belajar tatap muka.",
      `Nama siswa/orang tua: ${name}`,
      `Jenjang: ${grade}`,
      `Program: ${program || "Belum ditentukan"}`,
      phone ? `Nomor untuk dihubungi: ${phone}` : "",
    ].filter(Boolean).join("\n");

    window.open(whatsappLink(message), "_blank", "noopener,noreferrer");
    setSubmitted(true);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        onOpenChange(nextOpen);
        if (!nextOpen) setSubmitted(false);
      }}
    >
      <DialogContent
        className={styles.registrationDialog}
        title={submitted ? "Lanjutkan pendaftaran melalui WhatsApp" : "Mulai pendaftaran"}
        description="Isi informasi singkat, lalu lanjutkan percakapan dengan pengelola bimbel."
      >
        {submitted ? (
          <div className={styles.submittedMessage} role="status">
            <span><MessageCircle size={23} /></span>
            <p>Pesan pendaftaran sudah disiapkan. Periksa WhatsApp untuk melanjutkan.</p>
            <p className={styles.placeholderNote}>
              Nomor WhatsApp pada halaman ini masih placeholder. Ganti sebelum website dipublikasikan.
            </p>
            <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>Selesai</Button>
          </div>
        ) : (
          <form className={styles.registrationForm} onSubmit={submitRegistration}>
            <Input
              label="Nama siswa atau orang tua"
              name="name"
              autoComplete="name"
              placeholder="Nama lengkap"
              required
            />
            <Input
              label="Jenjang kelas"
              name="grade"
              placeholder="Contoh: kelas 5 SD"
              required
            />
            <label className={styles.selectField}>
              <span>Program yang diminati</span>
              <select name="program" defaultValue={selectedProgram}>
                <option value="">Belum ditentukan</option>
                {programs.map((program) => (
                  <option value={program.name} key={program.name}>{program.name}</option>
                ))}
              </select>
            </label>
            <Input
              label="Nomor WhatsApp untuk dihubungi (opsional)"
              name="phone"
              type="tel"
              autoComplete="tel"
              placeholder="08xx xxxx xxxx"
            />
            <p className={styles.placeholderNote}>
              Formulir ini meneruskan pesan ke WhatsApp dan belum menyimpan data pendaftaran.
            </p>
            <Button type="submit" size="lg" className={styles.submitButton}>
              Lanjutkan ke WhatsApp <ArrowRight size={16} aria-hidden="true" />
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

function MapPinIcon() {
  return <MapPin size={16} aria-hidden="true" />;
}

// statistik
function Statistics() {
  return (
    <section
      className={styles.statisticsSection}
      id="statistik"
      aria-labelledby="statistics-title"
    >
      <h2 className={styles.visuallyHidden} id="statistics-title">
        Statistik Bimbel Mandiri Miss Yuni
      </h2>
      <span className={styles.statisticsDots} aria-hidden="true" />
      <div className={styles.statisticsGrid}>
        {impactStats.map((statistic) => {
          const StatisticIcon = statistic.icon;

          return (
            <div className={styles.statistic} key={statistic.label}>
              <strong>{statistic.value}</strong>
              <span>
                <StatisticIcon size={20} aria-hidden="true" />
                {statistic.label}
              </span>
            </div>
          );
        })}
      </div>
      {/* <p className={styles.statisticsNote}>
        Angka contoh untuk desain — ganti dengan data aktual sebelum dipublikasikan.
      </p> */}
    </section>
  );
}

export default function LandingPage() {
  const [registrationOpen, setRegistrationOpen] = useState(false);
  const [selectedProgram, setSelectedProgram] = useState("");

  function openRegistration(programName = "") {
    setSelectedProgram(programName);
    setRegistrationOpen(true);
  }

  return (
    <main className={styles.page}>
      <SiteHeader onRegister={() => openRegistration()} />
      <Hero onRegister={() => openRegistration()} />
      <Statistics />
      <Programs onRegister={openRegistration} />
      <Advantages />
      <TeacherTeam />
      <Schedule onRegister={() => openRegistration()} />
      <Testimonials />
      <Location />
      <FAQ onRegister={() => openRegistration()} />
      <section className={styles.finalCta} aria-labelledby="final-cta-title">
        <div>
          <p className={styles.eyebrow}>Langkah pertama dimulai di sini</p>
          <h2 id="final-cta-title">Siap belajar dengan lebih percaya diri?</h2>
          <p>Hubungi kami untuk membicarakan program dan jadwal tatap muka.</p>
        </div>
        <div className={styles.finalCtaActions}>
          <Button type="button" size="lg" onClick={() => openRegistration()}>
            Daftar Sekarang <ArrowRight size={16} aria-hidden="true" />
          </Button>
          <WhatsAppLink className={styles.finalWhatsapp}>
            <MessageCircle size={16} aria-hidden="true" /> Hubungi WhatsApp
          </WhatsAppLink>
        </div>
      </section>
      <SiteFooter />
      <RegistrationDialog
        open={registrationOpen}
        onOpenChange={setRegistrationOpen}
        selectedProgram={selectedProgram}
      />
    </main>
  );
}
