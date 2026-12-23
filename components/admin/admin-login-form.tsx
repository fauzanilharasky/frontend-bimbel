"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight, BookOpen, LockKeyhole, ShieldCheck } from "lucide-react";
import { Button } from "@/components/arc/button/button";
import { Input } from "@/components/arc/input/input";
import { adminApiRequest } from "@/lib/admin-api";
import styles from "./admin-login.module.css";

export function AdminLoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submitLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    try {
      await adminApiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: formData.get("email"),
          password: formData.get("password"),
        }),
      });
      router.replace("/admin/dashboard");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Login gagal. Silakan coba lagi.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className={styles.page}>
      <section className={styles.intro} aria-labelledby="admin-login-title">
        <Link href="/" className={styles.brand}>
          <span className={styles.brandMark}>
            <Image
              src="/card/logo.svg"
              alt=""
              width={36}
              height={36}
              className={styles.footerBrandLogo}
              />
          </span>
          <span>
            Bimbel Mandiri
            <small>Miss Yuni</small>
          </span>
        </Link>
        <div className={styles.introCopy}>
            <h1 id="admin-login-title">Semua urusan bimbel, lebih terarah.</h1>
          <p>
            Pantau siswa, program belajar, jadwal, dan pesan dalam satu ruang
            kerja yang praktis.
          </p>
          <div className={styles.featureList}>
            <span><ShieldCheck size={18} aria-hidden="true" /> Informasi tersusun rapi</span>
            <span><LockKeyhole size={18} aria-hidden="true" /> Akses pengelola</span>
          </div>
        </div>
        <p className={styles.introFoot}>Bimbel Mandiri Miss Yuni · Batam</p>
      </section>

      <section className={styles.loginArea} aria-label="Login admin">
        <div className={styles.loginCard}>
          <Link href="/" className={styles.mobileBrand}>
            <span className={styles.brandMark}>
              <BookOpen size={21} aria-hidden="true" />
            </span>
            Bimbel Mandiri
          </Link>
          <div className={styles.cardHeading}>
            <div className={styles.cardEyebrow}>
              <span className={styles.adminBadge}>ADMIN</span>
              <Link href="/admin/register" className={styles.registerLink}>
                Daftar <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
            <h2>Selamat datang</h2>
            <p>Masuk ke ruang pengelola Bimbel Mandiri.</p>
          </div>

          <div className={styles.demoNotice} role="note">
            <strong>Akses aman</strong>
            <span>
              Masuk menggunakan akun pengelola yang sudah terdaftar.
            </span>
          </div>

          <form onSubmit={submitLogin}>
            <div className={styles.fields}>
              <Input
                label="Email"
                name="email"
                type="email"
                placeholder="nama@email.com"
                autoComplete="username"
                required
              />
              <Input
                label="Kata sandi"
                name="password"
                type="password"
                placeholder="Kata sandi admin"
                autoComplete="current-password"
                required
              />
            </div>

            {error ? (
              <p className={styles.registerError} role="alert">
                {error}
              </p>
            ) : null}

            <Button
              type="submit"
              size="lg"
              className={styles.previewButton}
              disabled={isSubmitting}
            >
              {isSubmitting ? "Memeriksa..." : "Masuk"}{" "}
              <ArrowRight size={16} aria-hidden="true" />
            </Button>
          </form>

          <Link href="/" className={styles.backLink}>
            Kembali ke halaman utama
          </Link>
        </div>
        <p className={styles.loginFoot}>Akses khusus untuk pengelola terdaftar.</p>
      </section>
    </main>
  );
}
