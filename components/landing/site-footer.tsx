import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";
import { ArrowRight, MessageCircle } from "lucide-react";
import {
  EMAIL_DISPLAY,
  WHATSAPP_DISPLAY,
  WHATSAPP_URL,
} from "./landing-data";
import styles from "../../app/page.module.css";

const footerNavigation = [
  { label: "Beranda", href: "/#beranda" },
  { label: "Tentang", href: "/tentang" },
  { label: "Blog", href: "/blog" },
  { label: "FAQ", href: "/#faq" },
  { label: "Kontak", href: "/#kontak" },
];

function WhatsAppLink({ children }: { children: ReactNode }) {
  const message =
    "Halo Bimbel Mandiri Miss Yuni, saya ingin bertanya tentang bimbingan belajar tatap muka.";

  return (
    <a
      className={styles.footerWhatsapp}
      href={`${WHATSAPP_URL}?text=${encodeURIComponent(message)}`}
      target="_blank"
      rel="noreferrer"
    >
      {children}
    </a>
  );
}

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerMain}>
        <div className={styles.footerIdentity}>
          <span className={styles.footerBrandMark}>
            <Image
              src="/card/logo.svg"
              alt=""
              width={36}
              height={36}
              className={styles.footerBrandLogo}
            />
          </span>
          <div className={styles.footerIdentityText}>
            <Link href="/#beranda" className={styles.footerBrand}>
              Bimbel Mandiri
            </Link>
            <Link href="/admin/login" className={styles.footerOwnerLink}>
              Miss Yuni <ArrowRight size={13} aria-hidden="true" />
            </Link>
          </div>
        </div>
        <p>
          Bimbingan belajar offline yang dekat, nyaman, dan mendukung proses
          belajar siswa.
        </p>
        <WhatsAppLink>
          <MessageCircle size={17} aria-hidden="true" />
          WhatsApp: {WHATSAPP_DISPLAY}
        </WhatsAppLink>
      </div>
      <div className={styles.footerLinks}>
        <h2>Navigasi</h2>
        {footerNavigation.map((item) => (
          <Link href={item.href} key={item.href}>
            {item.label}
          </Link>
        ))}
      </div>
      <div className={styles.footerLinks}>
        <h2>Hubungi kami</h2>
        <span>Email: {EMAIL_DISPLAY}</span>
        <span>
          Jadwal: <Link href="/#jadwal">08.00 - 21.00 WIB</Link>
        </span>
        <span>
          Alamat:{" "}
          <Link href="/#kontak">
            Jl. Taman Raya Tahap 3 blok .HE No.23, RT.003/RW.024, Belian, Kec.
            Batam Kota, Kota Batam, Kepulauan Riau 29464
          </Link>
        </span>
      </div>
      <div className={styles.footerBottom}>
        <span>© Bimbel Mandiri Miss Yuni.</span>
        <Link href="/#beranda">Kembali ke atas ↑</Link>
      </div>
    </footer>
  );
}
