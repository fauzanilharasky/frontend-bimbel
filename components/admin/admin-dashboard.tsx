"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Check,
  Clock3,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Users,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/arc/button/button";
import {
  adminApiRequest,
  approvePendingRegistration,
  getPendingRegistrations,
  ApiError,
  type AdminUser,
  type PendingRegistration,
} from "@/lib/admin-api";
import styles from "./admin-dashboard.module.css";

const navigation: { label: string; href: string; icon: LucideIcon }[] = [
  { label: "Dashboard", href: "#overview", icon: LayoutDashboard },
  { label: "Persetujuan akun", href: "#approvals", icon: Check },
  { label: "Data siswa", href: "#students", icon: Users },
  { label: "Program belajar", href: "#programs", icon: BookOpen },
  { label: "Jadwal kelas", href: "#schedules", icon: CalendarDays },
  { label: "Pengajar", href: "#teachers", icon: GraduationCap },
  { label: "Pesan masuk", href: "#messages", icon: MessageSquareText },
];

const metrics = [
  { label: "Total siswa", value: "128", detail: "+12% dari bulan lalu", icon: Users, tone: "blue" },
  { label: "Program aktif", value: "6", detail: "Semua program berjalan", icon: BookOpen, tone: "violet" },
  { label: "Kelas hari ini", value: "8", detail: "3 kelas berikutnya", icon: CalendarDays, tone: "green" },
  { label: "Pesan baru", value: "5", detail: "Perlu ditindaklanjuti", icon: MessageSquareText, tone: "amber" },
];

const schedules = [
  { time: "09.00", student: "Alya Putri", program: "Matematika · Kelas 5 SD", status: "Berlangsung", tone: "live" },
  { time: "13.30", student: "Rafi Pratama", program: "Bahasa Inggris · Kelas 8 SMP", status: "Berikutnya", tone: "next" },
  { time: "15.00", student: "Nadia Zahra", program: "Matematika · Kelas 10 SMA", status: "Terjadwal", tone: "planned" },
];

const recentStudents = [
  { initials: "NA", name: "Nadia Azzahra", grade: "Kelas 4 SD", program: "Matematika" },
  { initials: "FR", name: "Fajar Ramadhan", grade: "Kelas 7 SMP", program: "Bahasa Inggris" },
  { initials: "DP", name: "Dinda Permata", grade: "Kelas 11 SMA", program: "Persiapan ujian" },
];

const messages = [
  { initials: "SW", name: "Siti Wulandari", text: "Ingin bertanya tentang jadwal kelas Matematika.", time: "10 menit lalu" },
  { initials: "BA", name: "Budi Ananda", text: "Apakah tersedia kelas untuk siswa kelas 6 SD?", time: "45 menit lalu" },
];

export function AdminDashboard() {
  const router = useRouter();
  const [activeSection, setActiveSection] = useState("#overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<AdminUser | null>(null);
  const [authError, setAuthError] = useState("");
  const [authStatus, setAuthStatus] = useState<"checking" | "ready" | "error">("checking");
  const [logoutError, setLogoutError] = useState("");
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [pendingRegistrations, setPendingRegistrations] = useState<
    PendingRegistration[]
  >([]);
  const [pendingLoading, setPendingLoading] = useState(true);
  const [pendingLoadError, setPendingLoadError] = useState("");
  const [approvalError, setApprovalError] = useState("");
  const [approvalNotice, setApprovalNotice] = useState("");
  const [approvingUserId, setApprovingUserId] = useState<number | null>(null);
  const [todayLabel, setTodayLabel] = useState("");

  useEffect(() => {
    setTodayLabel(
      new Intl.DateTimeFormat("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(new Date()),
    );
  }, []);

  useEffect(() => {
    let active = true;
    adminApiRequest<AdminUser>("/auth/me")
      .then((authenticatedUser) => {
        if (!active) return;
        setUser(authenticatedUser);
        setAuthStatus("ready");
      })
      .catch((error: unknown) => {
        if (!active) return;
        if (error instanceof ApiError && error.status === 401) {
          router.replace("/admin/login");
          return;
        }
        setAuthError(
          error instanceof Error
            ? error.message
            : "Sesi admin tidak dapat diperiksa.",
        );
        setAuthStatus("error");
      });

    return () => {
      active = false;
    };
  }, [router]);

  useEffect(() => {
    if (authStatus !== "ready") return;
    let active = true;

    getPendingRegistrations()
      .then((registrations) => {
        if (active) setPendingRegistrations(registrations);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setPendingLoadError(
          error instanceof Error
            ? error.message
            : "Daftar akun pending tidak dapat dimuat.",
        );
      })
      .finally(() => {
        if (active) setPendingLoading(false);
      });

    return () => {
      active = false;
    };
  }, [authStatus]);

  async function logout() {
    setIsLoggingOut(true);
    setLogoutError("");
    try {
      await adminApiRequest("/auth/logout", { method: "POST" });
      router.replace("/admin/login");
    } catch (error) {
      setLogoutError(
        error instanceof Error ? error.message : "Tidak dapat keluar saat ini.",
      );
      setIsLoggingOut(false);
    }
  }

  async function approveRegistration(registration: PendingRegistration) {
    setApprovingUserId(registration.id);
    setApprovalError("");
    setApprovalNotice("");
    try {
      await approvePendingRegistration(registration.id);
      setPendingRegistrations((current) =>
        current.filter((item) => item.id !== registration.id),
      );
      setApprovalNotice(
        `Akun ${registration.email ?? registration.fullName ?? `#${registration.id}`} berhasil disetujui.`,
      );
    } catch (error) {
      setApprovalError(
        error instanceof Error ? error.message : "Akun tidak dapat disetujui.",
      );
    } finally {
      setApprovingUserId(null);
    }
  }

  function closeNavigation(href: string) {
    setActiveSection(href);
    setMobileOpen(false);
  }

  if (authStatus === "checking") {
    return <main className={styles.authGate} role="status">Loading...</main>;
  }

  if (authStatus === "error" || !user) {
    return (
      <main className={styles.authGate}>
        <div className={styles.authGateCard}>
          <h1>Dashboard belum dapat dibuka</h1>
          <p role="alert">{authError}</p>
          <button type="button" onClick={() => window.location.reload()}>
            Coba lagi
          </button>
          <Link href="/admin/login">Kembali ke login</Link>
        </div>
      </main>
    );
  }

  const initials = user.fullName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <div className={styles.shell}>
      {mobileOpen ? (
        <button
          type="button"
          className={styles.scrim}
          aria-label="Tutup menu navigasi"
          onClick={() => setMobileOpen(false)}
        />
      ) : null}
      <aside className={`${styles.sidebar} ${mobileOpen ? styles.sidebarOpen : ""}`}>
        <div className={styles.sidebarTop}>
          <Link href="/" className={styles.brand}>
            <span className={styles.brandMark}><BookOpen size={21} aria-hidden="true" /></span>
            <span>Bimbel Mandiri<small>{user.fullName}</small></span>
          </Link>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className={styles.closeSidebar}
            aria-label="Tutup menu"
            onClick={() => setMobileOpen(false)}
          >
            <X size={18} aria-hidden="true" />
          </Button>
        </div>

        <p className={styles.navCaption}>MENU UTAMA</p>
        <nav className={styles.navigation} aria-label="Navigasi dashboard admin">
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <a
                href={item.href}
                key={item.href}
                className={styles.navLink}
                aria-current={activeSection === item.href ? "page" : undefined}
                onClick={() => closeNavigation(item.href)}
              >
                <Icon size={18} aria-hidden="true" />
                <span>{item.label}</span>
                {item.label === "Persetujuan akun" && pendingRegistrations.length > 0 ? (
                  <span className={styles.navCount}>{pendingRegistrations.length}</span>
                ) : null}
                {item.label === "Pesan masuk" ? <span className={styles.navCount}>5</span> : null}
              </a>
            );
          })}
        </nav>

        <div className={styles.sidebarBottom}>
          <div className={styles.profile}>
            <Link href="/admin/profile" className={styles.profileLink}>
              <span className={styles.profileAvatar}>{initials}</span>
              <span className={styles.profileText}>
                <strong>{user.fullName}</strong>
                <small>{user.roleName}</small>
              </span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
          <button type="button" className={styles.logoutLink} onClick={logout} disabled={isLoggingOut}>
            <LogOut size={17} aria-hidden="true" /> {isLoggingOut ? "Keluar..." : "Keluar"}
          </button>
        </div>
      </aside>

      <main className={styles.main}>
        <header className={styles.topbar}>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className={styles.menuButton}
            aria-label="Buka menu navigasi"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(true)}
          >
            <Menu size={18} aria-hidden="true" />
          </Button>
          <div className={styles.breadcrumb}><span>Ruang pengelola</span><span>/</span><strong>Dashboard</strong></div>
          <div className={styles.topbarActions}>
            <Link href="/" className={styles.publicSiteLink}>Lihat website <ArrowUpRight size={15} aria-hidden="true" /></Link>
          </div>
        </header>

        <div className={styles.content}>
          <section className={styles.welcome} id="overview">
            <div>
              <p className={styles.eyebrow}>{todayLabel}</p>
              <h1>Selamat datang, {user.fullName} <span aria-hidden="true">👋</span></h1>
              <p>Berikut ringkasan aktivitas Bimbel Mandiri hari ini.</p>
            </div>
            <Button
              type="button"
              variant="primary"
              size="md"
              className={styles.actionButton}
              onClick={() => document.getElementById("schedules")?.scrollIntoView({ behavior: "smooth" })}
            >
              <CalendarDays size={17} aria-hidden="true" /> Lihat jadwal
            </Button>
          </section>

          <div className={styles.previewNotice} role="note">
            <span className={styles.noticeIcon}><Check size={17} aria-hidden="true" /></span>
            <p><strong>Sesi admin aktif.</strong> Ringkasan dashboard masih menggunakan data contoh.</p>
            <span className={styles.previewTag}>DATA DEMO</span>
          </div>
          {logoutError ? <p className={styles.dashboardError} role="alert">{logoutError}</p> : null}

          <section className={styles.metrics} aria-label="Ringkasan bimbel">
            {metrics.map((metric) => {
              const Icon = metric.icon;
              return (
                <article className={styles.metricCard} key={metric.label}>
                  <div className={`${styles.metricIcon} ${styles[metric.tone]}`}><Icon size={19} aria-hidden="true" /></div>
                  <p>{metric.label}</p>
                  <div className={styles.metricValue}>{metric.value}<span><ArrowUpRight size={13} aria-hidden="true" /> Demo</span></div>
                  <small>{metric.detail}</small>
                </article>
              );
            })}
          </section>

          <section className={styles.panel} id="approvals">
            <div className={styles.panelHeading}>
              <div>
                <h2>Persetujuan akun</h2>
                <p>Akun admin dan guru baru menunggu pemeriksaan</p>
              </div>
              <span className={styles.messageCount}>
                {pendingRegistrations.length} pending
              </span>
            </div>
            {approvalNotice ? (
              <p className={styles.approvalNotice} role="status">{approvalNotice}</p>
            ) : null}
            {approvalError || pendingLoadError ? (
              <p className={styles.dashboardError} role="alert">
                {approvalError || pendingLoadError}
              </p>
            ) : null}
            {pendingLoading ? (
              <p className={styles.approvalEmpty} role="status">Memuat pendaftaran...</p>
            ) : pendingRegistrations.length === 0 ? (
              <p className={styles.approvalEmpty}>Tidak ada akun yang menunggu persetujuan.</p>
            ) : (
              <div className={styles.approvalList}>
                {pendingRegistrations.map((registration) => (
                  <article className={styles.approvalRow} key={registration.id}>
                    <span className={styles.studentAvatar}>
                      {(registration.fullName ?? registration.email ?? "?")
                        .split(/\s+/)
                        .slice(0, 2)
                        .map((part) => part[0] ?? "")
                        .join("")
                        .toUpperCase()}
                    </span>
                    <span className={styles.approvalInfo}>
                      <strong>{registration.fullName || "Nama belum tersedia"}</strong>
                      <small>
                        {registration.email || "Email tidak tersedia"} ·{" "}
                        {registration.phone || "Nomor telepon tidak tersedia"} ·{" "}
                        {registration.role.roleName}
                      </small>
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      variant="primary"
                      disabled={approvingUserId !== null}
                      loading={approvingUserId === registration.id}
                      onClick={() => approveRegistration(registration)}
                    >
                      Setujui
                    </Button>
                  </article>
                ))}
              </div>
            )}
          </section>

          <div className={styles.primaryGrid}>
            <section className={styles.panel} id="schedules">
              <div className={styles.panelHeading}>
                <div><h2>Jadwal hari ini</h2><p>Ringkasan kelas yang berlangsung hari ini</p></div>
                <a href="#schedules" className={styles.panelLink}>Semua jadwal <ArrowRight size={14} aria-hidden="true" /></a>
              </div>
              <div className={styles.scheduleList}>
                {schedules.map((schedule) => (
                  <article className={styles.scheduleRow} key={schedule.student}>
                    <span className={styles.scheduleTime}><Clock3 size={14} aria-hidden="true" />{schedule.time}</span>
                    <span className={styles.scheduleInfo}><strong>{schedule.student}</strong><small>{schedule.program}</small></span>
                    <span className={`${styles.scheduleStatus} ${styles[schedule.tone]}`}>{schedule.status}</span>
                  </article>
                ))}
              </div>
            </section>

            <section className={styles.panel} id="messages">
              <div className={styles.panelHeading}>
                <div><h2>Pesan terbaru</h2><p>Contoh pertanyaan dari calon siswa</p></div>
                <span className={styles.messageCount}>5 baru</span>
              </div>
              <div className={styles.messageList}>
                {messages.map((message) => (
                  <article className={styles.messageRow} key={message.name}>
                    <span className={styles.messageAvatar}>{message.initials}</span>
                    <div className={styles.messageBody}>
                      <div><strong>{message.name}</strong><time>{message.time}</time></div>
                      <p>{message.text}</p>
                    </div>
                  </article>
                ))}
              </div>
              <a href="#messages" className={styles.messageAction}>Buka kotak pesan <ArrowRight size={14} aria-hidden="true" /></a>
            </section>
          </div>

          <div className={styles.secondaryGrid}>
            <section className={styles.panel} id="students">
              <div className={styles.panelHeading}>
                <div><h2>Siswa terbaru</h2><p>Siswa yang baru terdaftar · data contoh</p></div>
                <a href="#students" className={styles.panelLink}>Lihat semua <ArrowRight size={14} aria-hidden="true" /></a>
              </div>
              <div className={styles.studentList}>
                {recentStudents.map((student) => (
                  <article className={styles.studentRow} key={student.name}>
                    <span className={styles.studentAvatar}>{student.initials}</span>
                    <span className={styles.studentInfo}><strong>{student.name}</strong><small>{student.grade}</small></span>
                    <span className={styles.studentProgram}>{student.program}</span>
                  </article>
                ))}
              </div>
            </section>

            <section className={styles.panel} id="programs">
              <div className={styles.panelHeading}>
                <div><h2>Program belajar</h2><p>Program yang tersedia</p></div>
                <BookOpen size={18} className={styles.headingIcon} aria-hidden="true" />
              </div>
              <div className={styles.programChips}>
                <span>Matematika</span><span>Bahasa Inggris</span><span>Program SD</span>
                <span>Program SMP</span><span>Program SMA</span><span>Persiapan ujian</span>
              </div>
              <a href="#programs" className={styles.messageAction}>Kelola program <ArrowRight size={14} aria-hidden="true" /></a>
            </section>
          </div>

          <section className={styles.teacherPanel} id="teachers">
            <div className={styles.teacherIcon}><GraduationCap size={21} aria-hidden="true" /></div>
            <div><h2>Tim pengajar</h2><p>Data pengajar dapat dikelola dari dashboard setelah sistem admin terhubung.</p></div>
            <span className={styles.teacherCount}>2 pengajar <ArrowDownRight size={15} aria-hidden="true" /></span>
          </section>

          <footer className={styles.pageFooter} id="settings">
            <span>© Bimbel Mandiri Miss Yuni</span>
            <span>Dashboard Pengelola</span>
          </footer>
        </div>
      </main>
    </div>
  );
}
