"use client";

import { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  HeartHandshake,
  MapPin,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/arc/button/button";
import {
  AboutProfile,
  RegistrationDialog,
  SiteHeader,
} from "./landing-page";
import { SiteFooter } from "./site-footer";
import { WHATSAPP_URL } from "./landing-data";
import styles from "../../app/page.module.css";

const profileValues = [
  {
    icon: BookOpen,
    title: "Belajar tatap muka",
    description:
      "Siswa hadir langsung ke tempat bimbingan untuk belajar bersama pengajar.",
  },
  {
    icon: HeartHandshake,
    title: "Pendampingan yang dekat",
    description:
      "Proses belajar dibangun dengan komunikasi, perhatian, dan ruang untuk bertanya.",
  },
  {
    icon: ShieldCheck,
    title: "Sesuai kebutuhan siswa",
    description:
      "Program dan materi dibicarakan berdasarkan jenjang serta kebutuhan belajar.",
  },
];

export default function AboutPage() {
  const [registrationOpen, setRegistrationOpen] = useState(false);

  return (
    <main className={styles.page}>
      <SiteHeader onRegister={() => setRegistrationOpen(true)} activePage="about" />
      <section className={styles.aboutPageHero}>
        <p className={styles.eyebrow}>Tentang kami</p>
        <h1>
          Bimbel Mandiri
          <span> Miss Yuni</span>
        </h1>
        <p>
          Bimbingan belajar offline yang mendampingi siswa belajar lebih
          terarah dalam suasana yang nyaman dan suportif.
        </p>
        <div className={styles.aboutPageActions}>
          <Button type="button" onClick={() => setRegistrationOpen(true)}>
            Daftar Sekarang <ArrowRight size={16} aria-hidden="true" />
          </Button>
          <a
            href={`${WHATSAPP_URL}?text=${encodeURIComponent("Halo Bimbel Mandiri Miss Yuni, saya ingin mengenal profil dan program bimbingan belajar.")}`}
            target="_blank"
            rel="noreferrer"
            className={styles.aboutPageWhatsApp}
          >
            <MessageCircle size={16} aria-hidden="true" /> Hubungi WhatsApp
          </a>
        </div>
      </section>
      <AboutProfile />


      <section className={styles.profileValuesSection}>
        <div className={styles.profileValuesHeading}>
          <p className={styles.eyebrow}>Cara kami mendampingi</p>
          <h2>Belajar lebih baik saat siswa merasa didukung.</h2>
        </div>
        <div className={styles.profileValuesGrid}>
          {profileValues.map((value) => {
            const ValueIcon = value.icon;

            return (
              <article className={styles.profileValueCard} key={value.title}>
                <span><ValueIcon size={22} aria-hidden="true" /></span>
                <h3>{value.title}</h3>
                <p>{value.description}</p>
              </article>
            );
          })}
        </div>
      </section>
      <section className={styles.aboutPageContact}>
        <div>
          <p className={styles.eyebrow}>Kenali kami lebih dekat</p>
          <h2>Diskusikan kebutuhan belajar anak.</h2>
          <p>Hubungi pengelola untuk profil pengajar, lokasi, program, dan jadwal terbaru.</p>
        </div>
        <a
          href={`${WHATSAPP_URL}?text=${encodeURIComponent("Halo Bimbel Mandiri Miss Yuni, saya ingin bertanya mengenai profil bimbel dan program tatap muka.")}`}
          target="_blank"
          rel="noreferrer"
          className={styles.aboutPageWhatsApp}
        >
          <MapPin size={16} aria-hidden="true" />
          Tanya lebih lanjut
          <ArrowRight size={16} aria-hidden="true" />
        </a>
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
