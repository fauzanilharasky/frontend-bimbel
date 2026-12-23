"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import {
  Check,
  Eye,
  Pencil,
  Plus,
  Save,
  Search,
  ShieldCheck,
  X,
  XCircle,
} from "lucide-react";
import {
  ApiError,
  createStudent,
  getStudent,
  getStudents,
  setStudentVerification,
  updateStudent,
  type CreateStudentInput,
  type StudentRecord,
  type UpdateStudentInput,
} from "@/lib/admin-api";
import styles from "./student-management.module.css";

const grades = [
  ...Array.from({ length: 6 }, (_, index) => `Kelas ${index + 1} SD`),
  ...Array.from({ length: 3 }, (_, index) => `Kelas ${index + 7} SMP`),
  ...Array.from({ length: 3 }, (_, index) => `Kelas ${index + 10} SMA`),
];
const phonePattern = /^(?=(?:\D*\d){8,})[0-9+()\s-]{8,32}$/;

const emptyForm: CreateStudentInput = {
  fullName: "",
  email: "",
  phone: "",
  profilePhoto: null,
  gender: null,
  dateOfBirth: null,
  address: null,
  bio: null,
  studentCode: "",
  schoolName: "",
  grade: "",
  parentName: "",
  parentPhone: "",
};

type StudentNotification = {
  type: "success" | "error";
  title: string;
  message: string;
};

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase();
}

function formatDate(value: string | null) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

function verificationLabel(status: StudentRecord["verificationStatus"]) {
  if (status === "verified") return "Terverifikasi";
  if (status === "rejected") return "Ditolak";
  return "Menunggu";
}

function statusLabel(status: StudentRecord["status"]) {
  if (status === "active") return "Aktif";
  if (status === "non_active") return "Nonaktif";
  if (status === "closed") return "Closed";
  return "Pending";
}

function statusBadgeClass(status: StudentRecord["status"]) {
  if (status === "active") return styles.statusActive;
  if (status === "non_active") return styles.statusRejected;
  if (status === "closed") return styles.statusClosed;
  return styles.statusPending;
}

function toUpdateForm(student: StudentRecord): UpdateStudentInput {
  return {
    fullName: student.fullName,
    email: student.email,
    phone: student.phone,
    profilePhoto: student.profile.profilePhoto,
    gender: student.profile.gender,
    dateOfBirth: student.profile.dateOfBirth,
    address: student.profile.address,
    bio: student.profile.bio,
    studentCode: student.studentCode,
    schoolName: student.schoolName,
    grade: student.grade,
    parentName: student.parentName,
    parentPhone: student.parentPhone,
    status: student.status,
  };
}

export function StudentManagement({ isAdmin }: { isAdmin: boolean }) {
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [loading, setLoading] = useState(isAdmin);
  const [loadError, setLoadError] = useState("");
  const [notice, setNotice] = useState("");
  const [notification, setNotification] =
    useState<StudentNotification | null>(null);
  const [search, setSearch] = useState("");
  const [grade, setGrade] = useState("");
  const [verificationStatus, setVerificationStatus] = useState<
    "" | StudentRecord["verificationStatus"]
  >("");
  const [studentStatus, setStudentStatus] = useState<
    "" | StudentRecord["status"]
  >("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState<CreateStudentInput>(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [selectedStudent, setSelectedStudent] =
    useState<StudentRecord | null>(null);
  const [editForm, setEditForm] = useState<UpdateStudentInput | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [savingStudent, setSavingStudent] = useState(false);
  const [confirmSaveOpen, setConfirmSaveOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");
  const [verificationBusy, setVerificationBusy] = useState(false);

  useEffect(() => {
    if (!isAdmin) return;

    const controller = new AbortController();

    async function loadStudents() {
      setLoading(true);
      setLoadError("");
      try {
        const result = await getStudents(
          { q: search.trim(), grade, verificationStatus, status: studentStatus },
          controller.signal,
        );
        if (!controller.signal.aborted) setStudents(result);
      } catch (error: unknown) {
        if (!controller.signal.aborted) {
          setLoadError(
            error instanceof ApiError && error.status === 401
              ? "Sesi admin tidak valid atau telah berakhir. Silakan masuk kembali ke ruang pengelola."
              : error instanceof ApiError && error.status === 404
                ? "Endpoint /students tidak ditemukan. Backend di port 3001 perlu dijalankan ulang dengan versi terbaru."
                : error instanceof ApiError && error.status >= 500
                  ? `Backend gagal memuat data siswa (${error.message}). Pastikan migrasi database siswa sudah diterapkan dan backend memakai database yang benar.`
                : error instanceof Error
                  ? error.message
                  : "Data siswa tidak dapat dimuat.",
          );
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadStudents();

    return () => controller.abort();
  }, [
    grade,
    isAdmin,
    refreshKey,
    search,
    studentStatus,
    verificationStatus,
  ]);

  function updateForm<Field extends keyof CreateStudentInput>(
    field: Field,
    value: CreateStudentInput[Field],
  ) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function updateEditForm<Field extends keyof UpdateStudentInput>(
    field: Field,
    value: UpdateStudentInput[Field],
  ) {
    setEditForm((current) =>
      current ? { ...current, [field]: value } : current,
    );
  }

  function dismissNotification() {
    if (!notification) return;
    const reopenForm = notification.type === "error";
    setNotification(null);
    if (reopenForm) setCreateOpen(true);
  }

  async function submitStudent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotification(null);
    setNotice("");

    const invalidPhone = !phonePattern.test(form.phone.trim())
      ? "Nomor HP siswa"
      : !phonePattern.test(form.parentPhone.trim())
        ? "Nomor HP orang tua"
        : "";
    if (invalidPhone) {
      setCreateOpen(false);
      setNotification({
        type: "error",
        title: "Periksa nomor telepon",
        message: `${invalidPhone} harus berisi 8–32 karakter dan minimal 8 angka.`,
      });
      return;
    }

    setSubmitting(true);
    try {
      const created = await createStudent({
        ...form,
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        studentCode: form.studentCode.trim(),
        schoolName: form.schoolName.trim(),
        grade: form.grade.trim(),
        parentName: form.parentName.trim(),
        parentPhone: form.parentPhone.trim(),
      });
      setStudents([created]);
      setNotification({
        type: "success",
        title: "Data siswa berhasil ditambahkan",
        message: `${created.fullName} sudah tersimpan ke database dan ditampilkan dalam daftar siswa.`,
      });
      setForm(emptyForm);
      setCreateOpen(false);
      setSearch("");
      setGrade("");
      setVerificationStatus("");
      setStudentStatus("");
      setRefreshKey((key) => key + 1);
    } catch (error) {
      setCreateOpen(false);
      setNotification({
        type: "error",
        title: "Data siswa gagal ditambahkan",
        message:
          error instanceof ApiError && error.status === 401
            ? "Sesi admin tidak valid atau telah berakhir. Silakan masuk kembali ke ruang pengelola."
            : error instanceof ApiError && error.status === 403
              ? "Akses ditolak. Hanya admin yang dapat menambahkan siswa."
              : error instanceof ApiError && error.status === 404
                ? "Endpoint /students tidak ditemukan. Backend di port 3001 perlu dijalankan ulang dengan versi terbaru."
                : error instanceof Error
                  ? error.message
                  : "Terjadi kesalahan saat menyimpan data siswa.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function openDetails(id: number) {
    setDetailOpen(true);
    setDetailLoading(true);
    setDetailError("");
    setSelectedStudent(null);
    setEditForm(null);
    setEditMode(false);
    try {
      const student = await getStudent(id);
      setSelectedStudent(student);
      setEditForm(toUpdateForm(student));
    } catch (error) {
      setDetailError(
        error instanceof ApiError && error.status === 403
          ? "Akses ditolak. Hanya admin yang dapat melihat detail siswa."
          : error instanceof Error
            ? error.message
            : "Detail siswa tidak dapat dimuat.",
      );
    } finally {
      setDetailLoading(false);
    }
  }

  async function verifyStudent(status: "verified" | "rejected") {
    if (!selectedStudent) return;
    setVerificationBusy(true);
    setDetailError("");
    try {
      const updated = await setStudentVerification(selectedStudent.id, status);
      setSelectedStudent(updated);
      setEditForm(toUpdateForm(updated));
      setNotice(
        status === "verified"
          ? `${updated.fullName} berhasil diverifikasi.`
          : `Verifikasi ${updated.fullName} ditolak.`,
      );
      setRefreshKey((key) => key + 1);
    } catch (error) {
      setDetailError(
        error instanceof ApiError && error.status === 403
          ? "Akses ditolak. Hanya admin yang dapat memverifikasi siswa."
          : error instanceof Error
            ? error.message
            : "Status verifikasi gagal diperbarui.",
      );
    } finally {
      setVerificationBusy(false);
    }
  }

  function requestSaveConfirmation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedStudent || !editForm) return;

    const invalidPhone = !phonePattern.test(editForm.phone.trim())
      ? "Nomor HP siswa"
      : !phonePattern.test(editForm.parentPhone.trim())
        ? "Nomor HP orang tua"
        : "";
    if (invalidPhone) {
      setDetailError(
        `${invalidPhone} harus berisi 8–32 karakter dan minimal 8 angka.`,
      );
      return;
    }

    setDetailError("");
    setConfirmSaveOpen(true);
  }

  async function confirmSaveStudent() {
    if (!selectedStudent || !editForm || savingStudent) return;

    setSavingStudent(true);
    setDetailError("");
    try {
      const updated = await updateStudent(selectedStudent.id, {
        ...editForm,
        fullName: editForm.fullName.trim(),
        email: editForm.email.trim(),
        phone: editForm.phone.trim(),
        studentCode: editForm.studentCode.trim(),
        schoolName: editForm.schoolName.trim(),
        grade: editForm.grade.trim(),
        parentName: editForm.parentName.trim(),
        parentPhone: editForm.parentPhone.trim(),
      });
      setSelectedStudent(updated);
      setEditForm(toUpdateForm(updated));
      setEditMode(false);
      setConfirmSaveOpen(false);
      setStudents((current) =>
        current.map((student) => (student.id === updated.id ? updated : student)),
      );
      setNotification({
        type: "success",
        title: "Perubahan berhasil disimpan",
        message: `Data ${updated.fullName} berhasil diperbarui.`,
      });
      setRefreshKey((key) => key + 1);
    } catch (error) {
      setDetailError(
        error instanceof ApiError && error.status === 403
          ? "Akses ditolak. Hanya admin yang dapat mengubah data siswa."
          : error instanceof Error
            ? error.message
            : "Perubahan data siswa gagal disimpan.",
      );
      setConfirmSaveOpen(false);
    } finally {
      setSavingStudent(false);
    }
  }

  if (!isAdmin) {
    return (
      <section id="students" className={styles.panel}>
        <div className={styles.restricted} role="alert">
          <ShieldCheck size={23} aria-hidden="true" />
          <div>
            <h2>Akses Data Siswa dibatasi</h2>
            <p>Hanya pengguna dengan role admin yang dapat mengakses data siswa.</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="students" className={styles.panel}>
      <div className={styles.heading}>
        <div>
          <p className={styles.eyebrow}>MANAJEMEN AKADEMIK</p>
          <h2>Data Siswa</h2>
          <p className={styles.subtitle}>
            Kelola identitas, data akademik, status, dan verifikasi siswa.
          </p>
        </div>
        <button
          type="button"
          className={styles.primaryButton}
          onClick={() => {
            setForm(emptyForm);
            setNotification(null);
            setCreateOpen(true);
          }}
        >
          <Plus size={17} aria-hidden="true" />
          Tambah Siswa
        </button>
      </div>

      {notice ? (
        <p className={styles.notice} role="status">
          <Check size={16} aria-hidden="true" />
          {notice}
        </p>
      ) : null}
      {loadError ? (
        <p className={styles.error} role="alert">
          {loadError}
        </p>
      ) : null}

      <div className={styles.filters}>
        <label className={styles.search}>
          <Search size={17} aria-hidden="true" />
          <span className={styles.srOnly}>Cari siswa</span>
          <input
            type="search"
            placeholder="Cari nama, kode, email, HP, sekolah, orang tua..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
        <label className={styles.filter}>
          <span>Jenjang / kelas</span>
          <select value={grade} onChange={(event) => setGrade(event.target.value)}>
            <option value="">Semua kelas</option>
            {grades.map((item) => (
              <option value={item} key={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label className={styles.filter}>
          <span>Verifikasi</span>
          <select
            value={verificationStatus}
            onChange={(event) => {
              const value = event.target.value;
              if (
                value === "" ||
                value === "pending" ||
                value === "verified" ||
                value === "rejected"
              ) {
                setVerificationStatus(value);
              }
            }}
          >
            <option value="">Semua status</option>
            <option value="pending">Menunggu</option>
            <option value="verified">Terverifikasi</option>
            <option value="rejected">Ditolak</option>
          </select>
        </label>
        <label className={styles.filter}>
          <span>Status siswa</span>
          <select
            value={studentStatus}
            onChange={(event) => {
              const value = event.target.value;
              if (
                value === "" ||
                value === "pending" ||
                value === "active" ||
                value === "non_active" ||
                value === "closed"
              ) {
                setStudentStatus(value);
              }
            }}
          >
            <option value="">Semua status</option>
            <option value="pending">Pending</option>
            <option value="active">Aktif</option>
            <option value="non_active">Nonaktif</option>
            <option value="closed">Closed</option>
          </select>
        </label>
      </div>

      <div className={styles.tableMeta}>
        <strong>{loading ? "Memuat..." : `${students.length} siswa`}</strong>
        <span>Daftar siswa terbaru</span>
      </div>
      <div className={styles.tableScroll}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Siswa</th>
              <th>Kode / kontak</th>
              <th>Sekolah &amp; kelas</th>
              <th>Orang tua</th>
              <th>Status siswa</th>
              <th>Verifikasi</th>
              <th>
                <span className={styles.srOnly}>Aksi</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className={styles.empty}>
                  Memuat data siswa...
                </td>
              </tr>
            ) : students.length === 0 ? (
              <tr>
                <td colSpan={7} className={styles.empty}>
                  Maaf, data siswa yang Anda cari tidak ditemukan. Silakan periksa kembali kata kunci pencarian atau coba dengan kata kunci lainnya.
                </td>
              </tr>
            ) : (
              students.map((student) => (
                <tr key={student.id}>
                  <td>
                    <span className={styles.studentCell}>
                      <span className={styles.avatar}>
                        {initials(student.fullName) || "S"}
                      </span>
                      <span>
                        <strong>{student.fullName}</strong>
                        <small>{student.email}</small>
                      </span>
                    </span>
                  </td>
                  <td>
                    <span className={styles.primaryText}>{student.studentCode}</span>
                    <small className={styles.cellSub}>{student.phone}</small>
                  </td>
                  <td>
                    <span className={styles.primaryText}>{student.schoolName}</span>
                    <small className={styles.cellSub}>{student.grade}</small>
                  </td>
                  <td>
                    <span className={styles.primaryText}>{student.parentName}</span>
                    <small className={styles.cellSub}>{student.parentPhone}</small>
                  </td>
                  <td>
                    <span
                      className={`${styles.badge} ${statusBadgeClass(student.status)}`}
                    >
                      {statusLabel(student.status)}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`${styles.badge} ${
                        student.verificationStatus === "verified"
                          ? styles.statusVerified
                          : student.verificationStatus === "rejected"
                            ? styles.statusRejected
                            : styles.statusPending
                      }`}
                    >
                      {verificationLabel(student.verificationStatus)}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className={styles.detailButton}
                      onClick={() => openDetails(student.id)}
                      aria-label={`Lihat detail ${student.fullName}`}
                    >
                      <Eye size={16} aria-hidden="true" />
                      Detail
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create data to Table */}

      {createOpen ? (
        <div
          className={styles.modalBackdrop}
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !submitting) {
              setCreateOpen(false);
            }
          }}
        >
          <section
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-student-title"
          >
            <header className={styles.modalHeader}>
              <div>
                <p className={styles.eyebrow}>DATA BARU</p>
                <h2 id="create-student-title">Tambah Siswa</h2>
              </div>
              <button
                type="button"
                className={styles.iconButton}
                aria-label="Tutup form"
                disabled={submitting}
                onClick={() => setCreateOpen(false)}
              >
                <X size={19} aria-hidden="true" />
              </button>
            </header>
            <form className={styles.form} onSubmit={submitStudent}>
              <fieldset className={styles.fieldset}>
                <legend>Identitas &amp; Kontak Siswa</legend>
                <div className={styles.formGrid}>
                  <label>
                    Nama lengkap *
                    <input
                      required
                      minLength={2}
                      maxLength={150}
                      autoComplete="name"
                      value={form.fullName}
                      onChange={(event) =>
                        updateForm("fullName", event.target.value)
                      }
                    />
                  </label>
                  <label>
                    Email *
                    <input
                      required
                      type="email"
                      maxLength={254}
                      autoComplete="email"
                      value={form.email}
                      onChange={(event) => updateForm("email", event.target.value)}
                    />
                  </label>
                  <label>
                    No. HP siswa *
                    <input
                      required
                      type="tel"
                      inputMode="tel"
                      minLength={8}
                      maxLength={32}
                      autoComplete="tel"
                      value={form.phone}
                      onChange={(event) => updateForm("phone", event.target.value)}
                    />
                  </label>
                </div>
                <p className={styles.formHint}>
                  Data siswa disimpan langsung pada tabel students tanpa
                  membuat akun users.
                </p>
              </fieldset>

              <fieldset className={styles.fieldset}>
                <legend>Profil Siswa</legend>
                <div className={styles.formGrid}>
                  <label>
                    Foto profil (URL, opsional)
                    <input
                      type="url"
                      value={form.profilePhoto ?? ""}
                      onChange={(event) =>
                        updateForm(
                          "profilePhoto",
                          event.target.value || null,
                        )
                      }
                    />
                  </label>
                  <label>
                    Jenis kelamin
                    <select
                      value={form.gender ?? ""}
                      onChange={(event) =>
                        updateForm("gender", event.target.value || null)
                      }
                    >
                      <option value="">Tidak dipilih</option>
                      <option value="Laki-laki">Laki-laki</option>
                      <option value="Perempuan">Perempuan</option>
                    </select>
                  </label>
                  <label>
                    Tanggal lahir
                    <input
                      type="date"
                      value={form.dateOfBirth ?? ""}
                      onChange={(event) =>
                        updateForm("dateOfBirth", event.target.value || null)
                      }
                    />
                  </label>
                  <label className={styles.fullWidth}>
                    Alamat
                    <textarea
                      rows={2}
                      maxLength={2000}
                      value={form.address ?? ""}
                      onChange={(event) =>
                        updateForm("address", event.target.value || null)
                      }
                    />
                  </label>
                  <label className={styles.fullWidth}>
                    Bio / catatan
                    <textarea
                      rows={2}
                      maxLength={1000}
                      value={form.bio ?? ""}
                      onChange={(event) =>
                        updateForm("bio", event.target.value || null)
                      }
                    />
                  </label>
                </div>
              </fieldset>

              <fieldset className={styles.fieldset}>
                <legend>Data Akademik &amp; Orang Tua (students)</legend>
                <div className={styles.formGrid}>
                  <label>
                    Kode siswa *
                    <input
                      required
                      minLength={2}
                      maxLength={40}
                      placeholder="Contoh: BM-2026-001"
                      value={form.studentCode}
                      onChange={(event) =>
                        updateForm("studentCode", event.target.value)
                      }
                    />
                  </label>
                  <label>
                    Jenjang / kelas *
                    <select
                      required
                      value={form.grade}
                      onChange={(event) => updateForm("grade", event.target.value)}
                    >
                      <option value="">Pilih kelas</option>
                      {grades.map((item) => (
                        <option value={item} key={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className={styles.fullWidth}>
                    Nama sekolah *
                    <input
                      required
                      minLength={2}
                      maxLength={255}
                      value={form.schoolName}
                      onChange={(event) =>
                        updateForm("schoolName", event.target.value)
                      }
                    />
                  </label>
                  <label>
                    Nama orang tua / wali *
                    <input
                      required
                      minLength={2}
                      maxLength={150}
                      value={form.parentName}
                      onChange={(event) =>
                        updateForm("parentName", event.target.value)
                      }
                    />
                  </label>
                  <label>
                    No. HP orang tua *
                    <input
                      required
                      type="tel"
                      inputMode="tel"
                      minLength={8}
                      maxLength={32}
                      value={form.parentPhone}
                      onChange={(event) =>
                        updateForm("parentPhone", event.target.value)
                      }
                    />
                  </label>
                </div>
              </fieldset>
              <footer className={styles.formActions}>
                <button
                  type="button"
                  className={styles.secondaryButton}
                  disabled={submitting}
                  onClick={() => setCreateOpen(false)}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className={styles.primaryButton}
                  disabled={submitting}
                >
                  <Plus size={16} aria-hidden="true" />
                  {submitting ? "Menyimpan..." : "Simpan Data Siswa"}
                </button>
              </footer>
            </form>
          </section>
        </div>
      ) : null}

      {detailOpen ? (
        <div
          className={styles.modalBackdrop}
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setDetailOpen(false);
          }}
        >
          <section
            className={`${styles.modal} ${styles.detailModal}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="student-detail-title"
          >
            <header className={styles.modalHeader}>
              <div>
                <p className={styles.eyebrow}>PROFIL SISWA</p>
                <h2 id="student-detail-title">
                  {editMode ? "Edit Data Siswa" : "Detail Siswa"}
                </h2>
              </div>
              <div className={styles.detailHeaderActions}>
                {selectedStudent && !detailLoading && !editMode ? (
                  <button
                    type="button"
                    className={styles.detailButton}
                    onClick={() => {
                      setEditForm(toUpdateForm(selectedStudent));
                      setDetailError("");
                      setEditMode(true);
                    }}
                  >
                    <Pencil size={15} aria-hidden="true" />
                    Edit Data
                  </button>
                ) : null}
                <button
                  type="button"
                  className={styles.iconButton}
                  aria-label="Tutup detail"
                  disabled={savingStudent}
                  onClick={() => {
                    setDetailOpen(false);
                    setEditMode(false);
                  }}
                >
                  <X size={19} aria-hidden="true" />
                </button>
              </div>
            </header>
            {detailLoading ? (
              <p className={styles.empty}>Memuat detail siswa...</p>
            ) : detailError && !selectedStudent ? (
              <p className={styles.error} role="alert">
                {detailError}
              </p>
            ) : selectedStudent ? (
              <>
                {detailError ? (
                  <p className={styles.error} role="alert">
                    {detailError}
                  </p>
                ) : null}
                {editMode && editForm ? (
                  <form className={styles.form} onSubmit={requestSaveConfirmation}>
                    <fieldset className={styles.fieldset}>
                      <legend>Identitas &amp; Kontak Siswa</legend>
                      <div className={styles.formGrid}>
                        <label>
                          Nama lengkap *
                          <input
                            required
                            minLength={2}
                            maxLength={150}
                            value={editForm.fullName}
                            onChange={(event) =>
                              updateEditForm("fullName", event.target.value)
                            }
                          />
                        </label>
                        <label>
                          Email *
                          <input
                            required
                            type="email"
                            maxLength={254}
                            value={editForm.email}
                            onChange={(event) =>
                              updateEditForm("email", event.target.value)
                            }
                          />
                        </label>
                        <label>
                          No. HP siswa *
                          <input
                            required
                            type="tel"
                            inputMode="tel"
                            minLength={8}
                            maxLength={32}
                            value={editForm.phone}
                            onChange={(event) =>
                              updateEditForm("phone", event.target.value)
                            }
                          />
                        </label>
                      </div>
                    </fieldset>

                    <fieldset className={styles.fieldset}>
                      <legend>Profil Siswa</legend>
                      <div className={styles.formGrid}>
                        <label>
                          Foto profil (URL, opsional)
                          <input
                            type="url"
                            value={editForm.profilePhoto ?? ""}
                            onChange={(event) =>
                              updateEditForm(
                                "profilePhoto",
                                event.target.value || null,
                              )
                            }
                          />
                        </label>
                        <label>
                          Jenis kelamin
                          <select
                            value={editForm.gender ?? ""}
                            onChange={(event) =>
                              updateEditForm("gender", event.target.value || null)
                            }
                          >
                            <option value="">Tidak dipilih</option>
                            <option value="Laki-laki">Laki-laki</option>
                            <option value="Perempuan">Perempuan</option>
                          </select>
                        </label>
                        <label>
                          Tanggal lahir
                          <input
                            type="date"
                            value={editForm.dateOfBirth ?? ""}
                            onChange={(event) =>
                              updateEditForm(
                                "dateOfBirth",
                                event.target.value || null,
                              )
                            }
                          />
                        </label>
                        <label className={styles.fullWidth}>
                          Alamat
                          <textarea
                            rows={2}
                            maxLength={2000}
                            value={editForm.address ?? ""}
                            onChange={(event) =>
                              updateEditForm(
                                "address",
                                event.target.value || null,
                              )
                            }
                          />
                        </label>
                        <label className={styles.fullWidth}>
                          Bio / catatan
                          <textarea
                            rows={2}
                            maxLength={1000}
                            value={editForm.bio ?? ""}
                            onChange={(event) =>
                              updateEditForm("bio", event.target.value || null)
                            }
                          />
                        </label>
                      </div>
                    </fieldset>

                    <fieldset className={styles.fieldset}>
                      <legend>Data Akademik &amp; Orang Tua</legend>
                      <div className={styles.formGrid}>
                        <label>
                          Kode siswa *
                          <input
                            required
                            minLength={2}
                            maxLength={40}
                            value={editForm.studentCode}
                            onChange={(event) =>
                              updateEditForm("studentCode", event.target.value)
                            }
                          />
                        </label>
                        <label>
                          Jenjang / kelas *
                          <select
                            required
                            value={editForm.grade}
                            onChange={(event) =>
                              updateEditForm("grade", event.target.value)
                            }
                          >
                            <option value="">Pilih kelas</option>
                            {grades.map((item) => (
                              <option value={item} key={item}>
                                {item}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className={styles.fullWidth}>
                          Nama sekolah *
                          <input
                            required
                            minLength={2}
                            maxLength={255}
                            value={editForm.schoolName}
                            onChange={(event) =>
                              updateEditForm("schoolName", event.target.value)
                            }
                          />
                        </label>
                        <label>
                          Nama orang tua / wali *
                          <input
                            required
                            minLength={2}
                            maxLength={150}
                            value={editForm.parentName}
                            onChange={(event) =>
                              updateEditForm("parentName", event.target.value)
                            }
                          />
                        </label>
                        <label>
                          No. HP orang tua *
                          <input
                            required
                            type="tel"
                            inputMode="tel"
                            minLength={8}
                            maxLength={32}
                            value={editForm.parentPhone}
                            onChange={(event) =>
                              updateEditForm("parentPhone", event.target.value)
                            }
                          />
                        </label>
                        <label>
                          Status siswa *
                          <select
                            required
                            value={editForm.status}
                            onChange={(event) => {
                              const value = event.target.value;
                              if (
                                value === "pending" ||
                                value === "active" ||
                                value === "non_active" ||
                                value === "closed"
                              ) {
                                updateEditForm("status", value);
                              }
                            }}
                          >
                            <option value={selectedStudent.status}>
                              {statusLabel(selectedStudent.status)} (saat ini)
                            </option>
                            {selectedStudent.status !== "active" &&
                            selectedStudent.status !== "pending" ? (
                              <option value="pending">Pending</option>
                            ) : null}
                            {selectedStudent.status !== "active" ? (
                              <option value="active">Aktif</option>
                            ) : null}
                            {selectedStudent.status !== "non_active" ? (
                              <option value="non_active">Nonaktif</option>
                            ) : null}
                            {selectedStudent.status !== "closed" ? (
                              <option value="closed">Closed</option>
                            ) : null}
                          </select>
                        </label>
                      </div>
                    </fieldset>

                    <footer className={styles.formActions}>
                      <button
                        type="button"
                        className={styles.secondaryButton}
                        disabled={savingStudent}
                        onClick={() => {
                          setEditForm(toUpdateForm(selectedStudent));
                          setDetailError("");
                          setEditMode(false);
                        }}
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        className={styles.primaryButton}
                        disabled={savingStudent}
                      >
                        <Save size={16} aria-hidden="true" />
                        {savingStudent ? "Menyimpan..." : "Simpan Perubahan"}
                      </button>
                    </footer>
                  </form>
                ) : null}
                {!editMode ? (
                  <div className={styles.detailContent}>
                    <div className={styles.detailIdentity}>
                      <span className={styles.avatarLarge}>
                        {initials(selectedStudent.fullName) || "S"}
                      </span>
                      <div>
                        <h3>{selectedStudent.fullName}</h3>
                        <p>
                          {selectedStudent.studentCode} · {selectedStudent.grade}
                        </p>
                      </div>
                      <div className={styles.detailBadges}>
                        <span
                          className={`${styles.badge} ${statusBadgeClass(selectedStudent.status)}`}
                        >
                          {statusLabel(selectedStudent.status)}
                        </span>
                        <span
                          className={`${styles.badge} ${
                            selectedStudent.verificationStatus === "verified"
                              ? styles.statusVerified
                              : selectedStudent.verificationStatus === "rejected"
                                ? styles.statusRejected
                                : styles.statusPending
                          }`}
                        >
                          {verificationLabel(selectedStudent.verificationStatus)}
                        </span>
                      </div>
                    </div>
                    <div className={styles.detailGroups}>
                      <DetailGroup title="Identitas & kontak">
                        <Detail label="Email" value={selectedStudent.email} />
                        <Detail label="No. HP" value={selectedStudent.phone} />
                        <Detail
                          label="Status siswa"
                          value={statusLabel(selectedStudent.status)}
                        />
                      </DetailGroup>
                      <DetailGroup title="Profil siswa">
                        <Detail
                          label="Jenis kelamin"
                          value={selectedStudent.profile.gender}
                        />
                        <Detail
                          label="Tanggal lahir"
                          value={formatDate(selectedStudent.profile.dateOfBirth)}
                        />
                        <Detail
                          label="Alamat"
                          value={selectedStudent.profile.address}
                        />
                        <Detail label="Catatan" value={selectedStudent.profile.bio} />
                      </DetailGroup>
                      <DetailGroup title="Akademik & orang tua">
                        <Detail label="Sekolah" value={selectedStudent.schoolName} />
                        <Detail label="Kelas" value={selectedStudent.grade} />
                        <Detail
                          label="Orang tua / wali"
                          value={selectedStudent.parentName}
                        />
                        <Detail
                          label="No. HP orang tua"
                          value={selectedStudent.parentPhone}
                        />
                      </DetailGroup>
                      <DetailGroup title="Admin & verifikasi">
                        <Detail
                          label="Admin pengelola"
                          value={`${selectedStudent.manager.fullName}`}
                        />
                        <Detail
                          label="Diperiksa pada"
                          value={formatDate(selectedStudent.verifiedAt)}
                        />
                        {/* <Detail
                          label="ID admin pemeriksa"
                          value={
                            selectedStudent.verifiedByUserId
                              ? String(selectedStudent.verifiedByUserId)
                              : "Belum diverifikasi"
                          }
                        />
                        <Detail
                          label="ID admin pembuat"
                          value={String(selectedStudent.createdByUserId)}
                        /> */}
                      </DetailGroup>
                    </div>
                    {selectedStudent.verificationStatus === "pending" ? (
                      <div className={styles.verifyActions}>
                        <button
                          type="button"
                          className={styles.rejectButton}
                          disabled={verificationBusy}
                          onClick={() => verifyStudent("rejected")}
                        >
                          <XCircle size={16} aria-hidden="true" />
                          Tolak
                        </button>
                        <button
                          type="button"
                          className={styles.primaryButton}
                          disabled={verificationBusy}
                          onClick={() => verifyStudent("verified")}
                        >
                          <Check size={16} aria-hidden="true" />
                          {verificationBusy ? "Memproses..." : "Verifikasi Siswa"}
                        </button>
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </>
            ) : null}
          </section>
        </div>
      ) : null}

      {confirmSaveOpen && selectedStudent ? (
        <div
          className={`${styles.modalBackdrop} ${styles.confirmBackdrop}`}
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !savingStudent) {
              setConfirmSaveOpen(false);
            }
          }}
        >
          <section
            className={`${styles.modal} ${styles.confirmModal}`}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-student-save-title"
            aria-describedby="confirm-student-save-message"
          >
            <span className={styles.confirmIcon}>
              <ShieldCheck size={25} aria-hidden="true" />
            </span>
            <div className={styles.confirmCopy}>
              <h2 id="confirm-student-save-title">Simpan perubahan data?</h2>
              <p id="confirm-student-save-message">
                Perubahan data <strong>{selectedStudent.fullName}</strong> akan
                disimpan ke database. Pastikan informasi yang dimasukkan sudah
                benar.
              </p>
            </div>
            <div className={styles.confirmActions}>
              <button
                type="button"
                className={styles.secondaryButton}
                disabled={savingStudent}
                onClick={() => setConfirmSaveOpen(false)}
              >
                Periksa kembali
              </button>
              <button
                type="button"
                className={styles.primaryButton}
                disabled={savingStudent}
                onClick={confirmSaveStudent}
              >
                <Save size={16} aria-hidden="true" />
                {savingStudent ? "Menyimpan..." : "Ya, Simpan"}
              </button>
            </div>
          </section>
        </div>
      ) : null}

      {notification ? (
        <div
          className={`${styles.modalBackdrop} ${styles.notificationBackdrop}`}
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) dismissNotification();
          }}
        >
          <section
            className={`${styles.modal} ${styles.notificationModal}`}
            role={notification.type === "error" ? "alertdialog" : "dialog"}
            aria-modal="true"
            aria-labelledby="student-notification-title"
            aria-describedby="student-notification-message"
          >
            <span
              className={`${styles.notificationIcon} ${
                notification.type === "success"
                  ? styles.notificationSuccess
                  : styles.notificationFailure
              }`}
            >
              {notification.type === "success" ? (
                <Check size={27} strokeWidth={2.5} aria-hidden="true" />
              ) : (
                <XCircle size={27} strokeWidth={2.3} aria-hidden="true" />
              )}
            </span>
            <div className={styles.notificationCopy}>
              <h2 id="student-notification-title">{notification.title}</h2>
              <p id="student-notification-message">{notification.message}</p>
            </div>
            <button
              type="button"
              className={`${styles.primaryButton} ${styles.notificationButton} ${
                notification.type === "error" ? styles.notificationErrorButton : ""
              }`}
              onClick={dismissNotification}
            >
              Mengerti
            </button>
          </section>
        </div>
      ) : null}
    </section>
  );
}

function DetailGroup({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className={styles.detailGroup}>
      <h4>{title}</h4>
      {children}
    </section>
  );
}

function Detail({ label, value }: { label: string; value: string | null }) {
  return (
    <p className={styles.detailItem}>
      <span>{label}</span>
      <strong>{value?.trim() || "—"}</strong>
    </p>
  );
}
