"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/arc/button/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
} from "@/components/arc/dialog/dialog";
import { Input } from "@/components/arc/input/input";
import {
  getRegistrationRoles,
  registerAdmin,
  type RegisteredAccount,
  type RegistrationRole,
} from "@/lib/admin-api";
import styles from "./admin-login.module.css";

export function AdminRegisterForm() {
  const [passwordError, setPasswordError] = useState("");
  const [requestError, setRequestError] = useState("");
  const [roleLoadError, setRoleLoadError] = useState("");
  const [roles, setRoles] = useState<RegistrationRole[]>([]);
  const [selectedRoleId, setSelectedRoleId] = useState("");
  const [rolesLoading, setRolesLoading] = useState(true);
  const [registeredUser, setRegisteredUser] =
    useState<RegisteredAccount | null>(null);
  const [successOpen, setSuccessOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const selectedRole = roles.find(
    (role) => role.id === Number(selectedRoleId),
  );

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 15000);

    getRegistrationRoles(controller.signal)
      .then((availableRoles) => {
        if (!active) return;
        setRoles(availableRoles);
        if (availableRoles.length === 0) {
          setRoleLoadError(
            "Role admin/guru belum tersedia. Jalankan migrasi seed role pada database.",
          );
        }
      })
      .catch((error: unknown) => {
        if (!active) return;
        const detail = controller.signal.aborted
          ? "Server tidak merespons saat memuat daftar role."
          : error instanceof Error
            ? error.message
            : "Daftar role tidak dapat dimuat.";
        setRoleLoadError(
          `${detail} Periksa koneksi backend dan jalankan migrasi seed role.`,
        );
      })
      .finally(() => {
        window.clearTimeout(timeout);
        if (active) setRolesLoading(false);
      });

    return () => {
      active = false;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, []);

  async function submitRegistration(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting || registeredUser) return;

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
      const user = await registerAdmin({
        fullName: String(formData.get("fullName") ?? ""),
        email: String(formData.get("email") ?? ""),
        phone: String(formData.get("phone") ?? ""),
        password,
        confirmPassword: confirmation,
        roleId: Number(formData.get("roleId")),
        ...(selectedRole?.requiresBootstrapKey
          ? { bootstrapKey: String(formData.get("bootstrapKey") ?? "") }
          : {}),
      });
      setRegisteredUser(user);
      setSuccessOpen(true);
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
            <span><LockKeyhole size={18} aria-hidden="true" /> Kata sandi minimal 12 karakter</span>
          </div>
        </div>
        <p className={styles.introFoot}>Bimbel Mandiri Miss Yuni · Batam</p>
      </section>

      <section className={styles.loginArea} aria-label="Pendaftaran akun">
        <div className={styles.loginCard}>
          <Link href="/" className={styles.mobileBrand}>
            <span className={styles.brandMark}>
              <BookOpen size={21} aria-hidden="true" />
            </span>
            Bimbel Mandiri
          </Link>

          <div className={styles.cardHeading}>
            <div className={styles.cardEyebrow}>
              <span className={styles.adminBadge}>PENDAFTARAN</span>
              <Link href="/admin/login" className={styles.registerLink}>
                Masuk <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
            <h2>Buat akun pengelola</h2>
            <p>
              Admin pertama dapat diaktifkan dengan kunci bootstrap. Akun admin
              berikutnya dan guru menunggu persetujuan admin.
            </p>
          </div>

          <div className={styles.demoNotice} role="note">
            <strong>
              {selectedRole?.requiresBootstrapKey
                ? "Aktivasi admin pertama"
                : "Persetujuan admin"}
            </strong>
            <span>
              {selectedRole?.requiresBootstrapKey
                ? "Masukkan kunci bootstrap yang dikonfigurasi oleh pengelola sistem."
                : "Pendaftaran admin berikutnya dan akun guru akan menunggu persetujuan admin."}
            </span>
          </div>

          <form onSubmit={submitRegistration}>
            <fieldset
              className={styles.registerFieldset}
              disabled={isSubmitting || registeredUser !== null}
            >
              <div className={styles.registerFields}>
                <Input
                  label="Nama lengkap"
                  name="fullName"
                  type="text"
                  placeholder="Nama pengelola"
                  autoComplete="name"
                  required
                  maxLength={100}
                  onChange={clearFeedback}
                />
                <Input
                  label="Email"
                  name="email"
                  type="email"
                  placeholder="nama@email.com"
                  autoComplete="email"
                  required
                  maxLength={254}
                  onChange={clearFeedback}
                />
                <Input
                  label="Nomor WhatsApp"
                  name="phone"
                  type="tel"
                  placeholder="08xx xxxx xxxx"
                  autoComplete="tel"
                  required
                  maxLength={32}
                  onChange={clearFeedback}
                />
                <div className={styles.roleField}>
                  <label htmlFor="registration-role">Role akun</label>
                  <select
                    id="registration-role"
                    name="roleId"
                    value={selectedRoleId}
                    required
                    disabled={rolesLoading || roles.length === 0}
                    onChange={(event) => {
                      setSelectedRoleId(event.currentTarget.value);
                      clearFeedback();
                    }}
                  >
                    <option value="" disabled>
                      {rolesLoading ? "Memuat daftar role..." : "Pilih role"}
                    </option>
                    {roles.map((role) => (
                      <option key={role.id} value={role.id}>
                        {role.roleName}
                      </option>
                    ))}
                  </select>
                </div>
                {selectedRole?.requiresBootstrapKey ? (
                  <Input
                    label="Kunci bootstrap admin pertama"
                    name="bootstrapKey"
                    type="password"
                    autoComplete="off"
                    maxLength={256}
                    description="Kunci ini disimpan di backend .env dan hanya digunakan untuk mengaktifkan admin pertama."
                    required
                    onChange={clearFeedback}
                  />
                ) : null}
                <Input
                  label="Kata sandi"
                  name="password"
                  type="password"
                  placeholder="Minimal 12 karakter"
                  autoComplete="new-password"
                  minLength={12}
                  maxLength={72}
                  description="Minimal 12 karakter, dengan huruf besar, huruf kecil, angka, dan simbol."
                  required
                  onChange={clearFeedback}
                />
                <Input
                  label="Konfirmasi kata sandi"
                  name="confirmPassword"
                  type="password"
                  placeholder="Ulangi kata sandi"
                  autoComplete="new-password"
                  minLength={12}
                  maxLength={72}
                  required
                  error={passwordError || undefined}
                  onChange={clearFeedback}
                />
              </div>
            </fieldset>

            {requestError ? (
              <p className={styles.registerError} role="alert">
                {requestError}
              </p>
            ) : null}
            {roleLoadError ? (
              <p className={styles.registerError} role="alert">
                {roleLoadError}
              </p>
            ) : null}

            {isSubmitting ? (
              <div
                className={styles.registerLoading}
                role="status"
                aria-live="polite"
              >
                <span className={styles.loadingSpinner} aria-hidden="true" />
                <span>
                  <strong>Menyimpan akun dengan aman</strong>
                  <small>Menghubungkan formulir ke server dan database...</small>
                </span>
                <span className={styles.loadingPulse} aria-hidden="true" />
              </div>
            ) : null}

            <Button
              type="submit"
              size="lg"
              className={styles.registerSubmitButton}
              disabled={
                isSubmitting ||
                registeredUser !== null ||
                rolesLoading ||
                roles.length === 0
              }
              loading={isSubmitting}
            >
              {isSubmitting ? "Memproses pendaftaran..." : "Daftar akun"}{" "}
              <ArrowRight size={16} aria-hidden="true" />
            </Button>
          </form>

          <Link href="/admin/login" className={styles.backLink}>
            Kembali ke halaman login
          </Link>
        </div>
        <p className={styles.loginFoot}>Kunci bootstrap hanya digunakan untuk admin pertama.</p>
      </section>

      <Dialog open={successOpen} onOpenChange={setSuccessOpen}>
        <DialogContent
          title="Pendaftaran berhasil"
          description={
            registeredUser?.accountStatus === "active"
              ? "Admin pertama berhasil diaktifkan."
              : "Akun tersimpan dan sedang menunggu verifikasi admin."
          }
          className={styles.registerSuccessDialog}
        >
          <div className={styles.successModalBody}>
            <span className={styles.successModalIcon}>
              <CheckCircle2 size={30} aria-hidden="true" />
            </span>
            <p>
              Akun <strong>{registeredUser?.email}</strong> berhasil dibuat
              dengan role <strong>{registeredUser?.roleName}</strong> (ID{" "}
              <strong>{registeredUser?.roleId}</strong>) dengan status{" "}
              <strong>{registeredUser?.accountStatus}</strong>.
            </p>
            {registeredUser?.accountStatus === "active" ? (
              <Link href="/admin/login" className={styles.successModalLink}>
                Masuk ke dashboard <ArrowRight size={16} aria-hidden="true" />
              </Link>
            ) : (
              <p className={styles.roleAccessNote}>
                Admin aktif perlu menyetujui akun ini sebelum dapat digunakan.
              </p>
            )}
            <DialogClose asChild>
              <Button type="button" variant="secondary" size="md">
                Tutup
              </Button>
            </DialogClose>
          </div>
        </DialogContent>
      </Dialog>
    </main>
  );
}
