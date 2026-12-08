"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, LockKeyhole, ShieldCheck } from "lucide-react";
import { Button } from "@/components/arc/button/button";
import { Input } from "@/components/arc/input/input";
import { adminApiRequest, type AdminUser } from "@/lib/admin-api";
import styles from "./admin-login.module.css";

export function AdminRegisterForm() {
  const [passwordError, setPasswordError] = useState("");
  const [requestError, setRequestError] = useState("");
  const [registeredUser, setRegisteredUser] = useState<AdminUser | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submitRegistration(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const password = String(formData.get("password") ?? "");
    const confirmation = String(formData.get("confirmPassword") ?? "");

    if (password !== confirmation) {
      setPasswordError("Konfirmasi kata sandi belum sama.");
      return;
    }

    setPasswordError("");
    setRequestError("");
    setIsSubmitting(true);
    try {
      const user = await adminApiRequest<AdminUser>("/auth/register", {
        method: "POST",
        body: JSON.stringify({
          fullName: formData.get("fullName"),
          email: formData.get("email"),
          phone: formData.get("phone"),
          password,
          inviteCode: formData.get("inviteCode"),
        }),
      });
      setRegisteredUser(user);
    } catch (error) {
      setRequestError(
        error instanceof Error
          ? error.message
          : "Pendaftaran gagal. Silakan coba lagi.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function clearFeedback() {
    setPasswordError("");
    setRequestError("");
    setRegisteredUser(null);
  }

  return (
    <main className={styles.page}>
      <section className={styles.intro} aria-labelledby="admin-register-title">
        <Link href="/" className={styles.brand}>
          <span className={styles.brandMark}>
            <BookOpen size={23} aria-hidden="true" />
          </span>
          <span>
            Bimbel Mandiri
            <small>Miss Yuni</small>
          </span>
        </Link>
        <div className={styles.introCopy}>
          <span className={styles.kicker}>Akun pengelola</span>
          <h1 id="admin-register-title">Siapkan ruang kerja bimbel Anda.</h1>
          <p>
            Buat profil pengelola untuk membantu mengatur informasi dan aktivitas
            belajar dengan lebih mudah.
          </p>
          <div className={styles.featureList}>
            <span><ShieldCheck size={18} aria-hidden="true" /> Profil pengelola terpusat</span>
            <span><LockKeyhole size={18} aria-hidden="true" /> Kata sandi minimal 8 karakter</span>
          </div>
        </div>
        <p className={styles.introFoot}>Bimbel Mandiri Miss Yuni · Batam</p>
      </section>

      <section className={styles.loginArea} aria-label="Pendaftaran admin">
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
              <Link href="/admin/login" className={styles.registerLink}>
                Masuk <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
            <h2>Buat akun pengelola</h2>
            <p>Lengkapi data dan masukkan kode undangan pengelola.</p>
          </div>

          <div className={styles.demoNotice} role="note">
            <strong>Pendaftaran terbatas</strong>
            <span>
              Akun admin hanya dapat dibuat dengan kode undangan yang valid.
            </span>
          </div>

          <form onSubmit={submitRegistration}>
            <div className={styles.registerFields}>
              <Input
                label="Nama lengkap"
                name="fullName"
                type="text"
                placeholder="Nama pengelola"
                autoComplete="name"
                required
                onChange={clearFeedback}
              />
              <Input
                label="Email"
                name="email"
                type="email"
                placeholder="nama@email.com"
                autoComplete="email"
                required
                onChange={clearFeedback}
              />
              <Input
                label="Nomor WhatsApp"
                name="phone"
                type="tel"
                placeholder="08xx xxxx xxxx"
                autoComplete="tel"
                required
                onChange={clearFeedback}
              />
              <Input
                label="Kode undangan"
                name="inviteCode"
                type="password"
                placeholder="Masukkan kode undangan"
                autoComplete="off"
                required
                onChange={clearFeedback}
              />
              <Input
                label="Kata sandi"
                name="password"
                type="password"
                placeholder="Minimal 8 karakter"
                autoComplete="new-password"
                minLength={8}
                required
                onChange={clearFeedback}
              />
              <Input
                label="Konfirmasi kata sandi"
                name="confirmPassword"
                type="password"
                placeholder="Ulangi kata sandi"
                autoComplete="new-password"
                minLength={8}
                required
                error={passwordError || undefined}
                onChange={clearFeedback}
              />
            </div>

            {requestError ? (
              <p className={styles.registerError} role="alert">
                {requestError}
              </p>
            ) : null}

            {registeredUser ? (
              <p className={styles.successNotice} role="status">
                <strong>Akun berhasil dibuat.</strong>
                Akun {registeredUser.email} sudah tersimpan. Silakan masuk.
                {" "}
                <Link href="/admin/login">Ke halaman login</Link>
              </p>
            ) : null}

            <Button
              type="submit"
              size="lg"
              className={styles.registerSubmitButton}
              disabled={isSubmitting || registeredUser !== null}
            >
              {isSubmitting ? "Mendaftarkan..." : "Daftar akun"}{" "}
              <ArrowRight size={16} aria-hidden="true" />
            </Button>
          </form>

          <Link href="/admin/login" className={styles.backLink}>
            Kembali ke halaman login
          </Link>
        </div>
        <p className={styles.loginFoot}>Pendaftaran dilindungi kode undangan.</p>
      </section>
    </main>
  );
}
