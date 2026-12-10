"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, UserRound } from "lucide-react";
import { Button } from "@/components/arc/button/button";
import {
  ApiError,
  getMyProfile,
  updateMyProfile,
  type MyProfile,
  type UpdateMyProfileInput,
} from "@/lib/admin-api";
import styles from "./admin-profile.module.css";

type ProfileForm = UpdateMyProfileInput;

const emptyForm: ProfileForm = {
  fullName: "",
  phone: "",
  profilePhoto: "",
  gender: "",
  dateOfBirth: "",
  address: "",
  bio: "",
};

export function AdminProfile() {
  const router = useRouter();
  const [profile, setProfile] = useState<MyProfile | null>(null);
  const [form, setForm] = useState<ProfileForm>(emptyForm);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;

    getMyProfile()
      .then((result) => {
        if (!active) return;
        setProfile(result);
        setForm({
          fullName: result.fullName,
          phone: result.phone,
          profilePhoto: result.profile.profilePhoto ?? "",
          gender: result.profile.gender ?? "",
          dateOfBirth: result.profile.dateOfBirth ?? "",
          address: result.profile.address ?? "",
          bio: result.profile.bio ?? "",
        });
      })
      .catch((requestError: unknown) => {
        if (!active) return;
        if (requestError instanceof ApiError && requestError.status === 401) {
          router.replace("/admin/login");
          return;
        }
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Data profil tidak dapat dimuat.",
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [router]);

  function updateField(field: keyof ProfileForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setNotice("");
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;

    setIsSaving(true);
    setError("");
    setNotice("");
    try {
      const updatedProfile = await updateMyProfile({
        ...form,
        profilePhoto: form.profilePhoto || null,
        gender: form.gender || null,
        dateOfBirth: form.dateOfBirth || null,
        address: form.address || null,
        bio: form.bio || null,
      });
      setProfile(updatedProfile);
      setForm({
        fullName: updatedProfile.fullName,
        phone: updatedProfile.phone,
        profilePhoto: updatedProfile.profile.profilePhoto ?? "",
        gender: updatedProfile.profile.gender ?? "",
        dateOfBirth: updatedProfile.profile.dateOfBirth ?? "",
        address: updatedProfile.profile.address ?? "",
        bio: updatedProfile.profile.bio ?? "",
      });
      setNotice("Profil berhasil disimpan.");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Profil tidak dapat disimpan.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link href="/admin/dashboard" className={styles.backLink}>
          <ArrowLeft size={17} aria-hidden="true" />
          Kembali ke dashboard
        </Link>
        <span className={styles.headerIcon}>
          <UserRound size={20} aria-hidden="true" />
        </span>
      </header>

      <section className={styles.content}>
        <div className={styles.title}>
          <p>AKUN PENGELOLA</p>
          <h1>Profil saya</h1>
          <span>*Silahkan Lengkapi Data Profile Anda</span>
        </div>

        {isLoading ? (
          <div className={styles.card} role="status">Memuat profil...</div>
        ) : error && !profile ? (
          <div className={styles.card}>
            <p className={styles.error} role="alert">{error}</p>
            <Button type="button" variant="secondary" onClick={() => window.location.reload()}>
              Coba lagi
            </Button>
          </div>
        ) : profile ? (
          <form className={styles.card} onSubmit={saveProfile}>
            <div className={styles.accountSummary}>
              <span className={styles.avatar}>
                {profile.fullName
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((part) => part[0] ?? "")
                  .join("")
                  .toUpperCase()}
              </span>
              <div>
                <strong>{profile.fullName}</strong>
                <span>{profile.email}</span>
                <small>{profile.roleName}</small>
              </div>
            </div>

            <div className={styles.fields}>
              <label>
                Nama lengkap
                <input
                  value={form.fullName}
                  onChange={(event) => updateField("fullName", event.target.value)}
                  maxLength={150}
                  required
                />
              </label>
              <label>
                Email akun
                <input value={profile.email} type="email" readOnly />
                <small>Email akun tidak dapat diubah dari halaman profil.</small>
              </label>
              <label>
                Nomor telepon
                <input
                  value={form.phone}
                  onChange={(event) => updateField("phone", event.target.value)}
                  maxLength={32}
                  type="tel"
                />
              </label>
              <label>
                Foto profil (URL)
                <input
                  value={form.profilePhoto}
                  onChange={(event) => updateField("profilePhoto", event.target.value)}
                  maxLength={500}
                  type="url"
                  placeholder="https://..."
                />
              </label>
              <label>
                Jenis kelamin
                <select
                  value={form.gender}
                  onChange={(event) => updateField("gender", event.target.value)}
                >
                  <option value="">Pilih jenis kelamin</option>
                  <option value="perempuan">Perempuan</option>
                  <option value="laki-laki">Laki-laki</option>
                  <option value="lainnya">Lainnya</option>
                </select>
              </label>
              <label>
                Tanggal lahir
                <input
                  value={form.dateOfBirth}
                  onChange={(event) => updateField("dateOfBirth", event.target.value)}
                  type="date"
                />
              </label>
              <label className={styles.fullWidth}>
                Alamat
                <textarea
                  value={form.address}
                  onChange={(event) => updateField("address", event.target.value)}
                  maxLength={5000}
                  rows={3}
                />
              </label>
              <label className={styles.fullWidth}>
                Tentang saya
                <textarea
                  value={form.bio}
                  onChange={(event) => updateField("bio", event.target.value)}
                  maxLength={5000}
                  rows={4}
                />
              </label>
            </div>

            {error ? <p className={styles.error} role="alert">{error}</p> : null}
            {notice ? (
              <p className={styles.notice} role="status">
                <Check size={16} aria-hidden="true" /> {notice}
              </p>
            ) : null}
            <div className={styles.actions}>
              <Button type="submit" disabled={isSaving} loading={isSaving}>
                {isSaving ? "Menyimpan..." : "Simpan profil"}
              </Button>
            </div>
          </form>
        ) : null}
      </section>
    </main>
  );
}
