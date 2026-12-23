"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  ChartColumnIncreasing,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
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
  Dialog,
  DialogContent,
} from "@/components/arc/dialog/dialog";
import {
  adminApiRequest,
  getDashboardAnalytics,
  ApiError,
  type AdminUser,
  type DashboardAnalytics,
} from "@/lib/admin-api";
import { StudentManagement } from "./student-management";
import styles from "./admin-dashboard.module.css";

const navigation: { label: string; href: string; icon: LucideIcon }[] = [
  { label: "Dashboard", href: "/admin/dashboard#overview", icon: LayoutDashboard },
  { label: "Data siswa", href: "/admin/dashboard/students", icon: Users },
  { label: "Program belajar", href: "/admin/dashboard#programs", icon: BookOpen },
  { label: "Jadwal kelas", href: "/admin/dashboard#schedules", icon: CalendarDays },
  { label: "Pengajar", href: "/admin/dashboard#teachers", icon: GraduationCap },
  { label: "Pesan masuk", href: "/admin/dashboard#messages", icon: MessageSquareText },
];

const metrics = [
  { label: "Total siswa", value: "", detail: "Data dari database siswa", icon: Users, tone: "blue" },
  { label: "Program aktif", value: "6", detail: "Semua program berjalan", icon: BookOpen, tone: "violet" },
  { label: "Kelas hari ini", value: "8", detail: "3 kelas berikutnya", icon: CalendarDays, tone: "green" },
  { label: "Pesan baru", value: "5", detail: "Perlu ditindaklanjuti", icon: MessageSquareText, tone: "amber" },
];

const schedules = [
  { time: "09.00", student: "Alya Putri", program: "Matematika · Kelas 5 SD", status: "Berlangsung", tone: "live" },
  { time: "13.30", student: "Rafi Pratama", program: "Bahasa Inggris · Kelas 8 SMP", status: "Berikutnya", tone: "next" },
  { time: "15.00", student: "Nadia Zahra", program: "Matematika · Kelas 10 SMA", status: "Terjadwal", tone: "planned" },
];

const messages = [
  { initials: "SW", name: "Siti Wulandari", text: "Ingin bertanya tentang jadwal kelas Matematika.", time: "10 menit lalu" },
  { initials: "BA", name: "Budi Ananda", text: "Apakah tersedia kelas untuk siswa kelas 6 SD?", time: "45 menit lalu" },
];

function formatAnalyticsMonth(month: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    month: "short",
    timeZone: "UTC",
  }).format(new Date(`${month}-01T00:00:00Z`));
}

export function AdminDashboard({
  page = "dashboard",
}: {
  page?: "dashboard" | "students";
}) {
  const router = useRouter();
  const [activeSection, setActiveSection] = useState(
    page === "students" ? "/admin/dashboard/students" : "/admin/dashboard#overview",
  );
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<AdminUser | null>(null);
  const [authError, setAuthError] = useState("");
  const [authStatus, setAuthStatus] = useState<"checking" | "ready" | "error">("checking");
  const [logoutError, setLogoutError] = useState("");
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [logoutComplete, setLogoutComplete] = useState(false);
  const [dashboardAnalytics, setDashboardAnalytics] =
    useState<DashboardAnalytics | null>(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [analyticsError, setAnalyticsError] = useState("");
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
    function syncActiveNavigation() {
      const currentUrl = new URL(window.location.href);
      const currentItem = navigation.find((item) => {
        const targetUrl = new URL(item.href, window.location.origin);
        return (
          targetUrl.pathname === currentUrl.pathname &&
          targetUrl.hash === currentUrl.hash
        );
      });

      setActiveSection(
        currentItem?.href ??
          (page === "students"
            ? "/admin/dashboard/students"
            : "/admin/dashboard#overview"),
      );
    }

    syncActiveNavigation();
    window.addEventListener("hashchange", syncActiveNavigation);
    window.addEventListener("popstate", syncActiveNavigation);
    return () => {
      window.removeEventListener("hashchange", syncActiveNavigation);
      window.removeEventListener("popstate", syncActiveNavigation);
    };
  }, [page]);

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
    if (authStatus !== "ready" || page !== "dashboard") return;
    let active = true;
    const controller = new AbortController();
    setAnalyticsLoading(true);
    setAnalyticsError("");

    getDashboardAnalytics(controller.signal)
      .then((analytics) => {
        if (active) setDashboardAnalytics(analytics);
      })
      .catch((error: unknown) => {
        if (!active || controller.signal.aborted) return;
        setAnalyticsError(
          error instanceof Error
            ? error.message
            : "Statistik dashboard tidak dapat dimuat.",
        );
      })
      .finally(() => {
        if (active) setAnalyticsLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [authStatus, page]);

  useEffect(() => {
    if (!logoutComplete) return;
    const redirectTimer = window.setTimeout(() => {
      window.location.replace("/admin/login");
    }, 1400);

    return () => window.clearTimeout(redirectTimer);
  }, [logoutComplete]);

  function openLogoutDialog() {
    setLogoutError("");
    setLogoutComplete(false);
    setLogoutDialogOpen(true);
  }

  function handleLogoutDialogOpenChange(open: boolean) {
    if (isLoggingOut && !open) return;
    if (!open && logoutComplete) {
      window.location.replace("/admin/login");
      return;
    }

    setLogoutDialogOpen(open);
    if (!open) setLogoutError("");
  }

  async function logout() {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    setLogoutError("");
    try {
      await adminApiRequest("/auth/logout", { method: "POST" });
      setLogoutComplete(true);
    } catch (error) {
      setLogoutError(
        error instanceof Error ? error.message : "Tidak dapat keluar saat ini.",
      );
    } finally {
      setIsLoggingOut(false);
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
          <h1>{page === "students" ? "Data siswa belum dapat dibuka" : "Dashboard belum dapat dibuka"}</h1>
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
  const isAdmin = user.roleName.trim().toLowerCase() === "admin";
  const maxStudentCount = Math.max(
    ...(dashboardAnalytics?.studentGrowth.map((item) => item.total) ?? []),
    1,
  );
  const maxVisitorCount = Math.max(
    ...(dashboardAnalytics?.visitorGrowth.map((item) => item.visitors) ?? []),
    1,
  );
  const currentMonthVisitors =
    dashboardAnalytics?.visitorGrowth[
      dashboardAnalytics.visitorGrowth.length - 1
    ]?.visitors ?? 0;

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
            <span className={styles.brandMark}>
              <Image
                src="/card/logo.svg"
                alt=""
                width={34}
                height={34}
                className={styles.brandLogo}
              />
            </span>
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
              <Link
                href={item.href}
                key={item.href}
                className={styles.navLink}
                aria-current={activeSection === item.href ? "page" : undefined}
                onClick={() => closeNavigation(item.href)}
              >
                <Icon size={18} aria-hidden="true" />
                <span>{item.label}</span>
                {item.label === "Pesan masuk" ? <span className={styles.navCount}>5</span> : null}
              </Link>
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
          <button type="button" className={styles.logoutLink} onClick={openLogoutDialog}>
            <LogOut size={19} aria-hidden="true" /> Keluar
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
          <div className={styles.breadcrumb}><span>Ruang pengelola</span><span>/</span><strong>{page === "students" ? "Data Siswa" : "Dashboard"}</strong></div>
          <div className={styles.topbarActions}>
            <Link href="/" className={styles.publicSiteLink}>Lihat website <ArrowUpRight size={15} aria-hidden="true" /></Link>
          </div>
        </header>

        <div className={styles.content}>
          {page === "students" ? (
            <>
              <StudentManagement isAdmin={isAdmin} />
              <footer className={styles.pageFooter}>
                <span>© Bimbel Mandiri Miss Yuni</span>
                <span>Ruang Pengelola · Data Siswa</span>
              </footer>
            </>
          ) : (
            <>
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

          <section className={styles.metrics} aria-label="Ringkasan bimbel">
            {metrics.map((metric) => {
              const Icon = metric.icon;
              const isStudentTotal = metric.label === "Total siswa";
              return (
                <article className={styles.metricCard} key={metric.label}>
                  <div className={`${styles.metricIcon} ${styles[metric.tone]}`}><Icon size={19} aria-hidden="true" /></div>
                  <p>{metric.label}</p>
                  <div className={styles.metricValue}>
                    {isStudentTotal
                      ? analyticsLoading
                        ? "..."
                        : dashboardAnalytics?.totalStudents.toLocaleString("id-ID") ?? "—"
                      : metric.value}
                    {!isStudentTotal ? (
                      <span><ArrowUpRight size={13} aria-hidden="true" /> Demo</span>
                    ) : null} <span className={styles.metricTone}><Check size={15} aria-hidden="true" /> Terkini</span>
                  </div>
                  <small>{metric.detail}</small>
                </article>
              );
            })}
          </section>

          <section className={styles.analyticsGrid} id="statistics" aria-label="Statistik pertumbuhan">
            <article className={styles.panel}>
              <div className={styles.panelHeading}>
                <div>
                  <h2>Siswa baru per jenjang</h2>
                  <p>Data siswa yang ditambahkan dalam 6 bulan terakhir</p>
                </div>
                <Users size={18} className={styles.headingIcon} aria-hidden="true" />
              </div>
              {analyticsError ? (
                <p className={styles.dashboardError} role="alert">{analyticsError}</p>
              ) : analyticsLoading ? (
                <p className={styles.analyticsMessage} role="status">Memuat statistik siswa...</p>
              ) : dashboardAnalytics ? (
                <>
                  <div className={styles.chartLegend} aria-label="Keterangan jenjang">
                    <span><i className={styles.legendSd} /> SD</span>
                    <span><i className={styles.legendSmp} /> SMP</span>
                    <span><i className={styles.legendSma} /> SMA</span>
                    <span><i className={styles.legendOther} /> Lainnya</span>
                  </div>
                  <div className={styles.chartBars}>
                    {dashboardAnalytics.studentGrowth.map((month) => {
                      const monthLabel = formatAnalyticsMonth(month.month);
                      return (
                        <div
                          className={styles.chartColumn}
                          key={month.month}
                          role="img"
                          aria-label={`${monthLabel}: total ${month.total}; SD ${month.sd}, SMP ${month.smp}, SMA ${month.sma}, lainnya ${month.other}`}
                        >
                          <span className={styles.chartValue}>{month.total}</span>
                          <div className={styles.chartPlot} aria-hidden="true">
                            <div
                              className={styles.chartStack}
                              style={{ height: `${(month.total / maxStudentCount) * 100}%` }}
                            >
                              {month.total > 0 ? (
                                <>
                                  <span className={styles.chartSd} style={{ height: `${(month.sd / month.total) * 100}%` }} />
                                  <span className={styles.chartSmp} style={{ height: `${(month.smp / month.total) * 100}%` }} />
                                  <span className={styles.chartSma} style={{ height: `${(month.sma / month.total) * 100}%` }} />
                                  <span className={styles.chartOther} style={{ height: `${(month.other / month.total) * 100}%` }} />
                                </>
                              ) : null}
                            </div>
                          </div>
                          <span className={styles.chartMonth}>{monthLabel}</span>
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : null}
            </article>

            <article className={styles.panel}>
              <div className={styles.panelHeading}>
                <div>
                  <h2>Pengunjung website</h2>
                  <p>Browser unik yang mengunjungi website per bulan</p>
                </div>
                <ChartColumnIncreasing size={18} className={styles.headingIcon} aria-hidden="true" />
              </div>
              {analyticsError ? (
                <p className={styles.dashboardError} role="alert">{analyticsError}</p>
              ) : analyticsLoading ? (
                <p className={styles.analyticsMessage} role="status">Memuat statistik pengunjung...</p>
              ) : dashboardAnalytics ? (
                <>
                  <div className={styles.visitorSummary}>
                    <strong>
                      {currentMonthVisitors.toLocaleString("id-ID")}
                    </strong>
                    <span>pengunjung unik bulan ini</span>
                  </div>
                  <div className={`${styles.chartBars} ${styles.visitorChart}`}>
                    {dashboardAnalytics.visitorGrowth.map((month) => {
                      const monthLabel = formatAnalyticsMonth(month.month);
                      return (
                        <div
                          className={styles.chartColumn}
                          key={month.month}
                          role="img"
                          aria-label={`${monthLabel}: ${month.visitors} pengunjung unik`}
                        >
                          <span className={styles.chartValue}>{month.visitors}</span>
                          <div className={styles.chartPlot} aria-hidden="true">
                            <span
                              className={styles.visitorBar}
                              style={{ height: `${(month.visitors / maxVisitorCount) * 100}%` }}
                            />
                          </div>
                          <span className={styles.chartMonth}>{monthLabel}</span>
                        </div>
                      );
                    })}
                  </div>
                  <p className={styles.analyticsNote}>
                    Dihitung per browser menggunakan ID acak yang di-hash; tidak menyimpan nama atau alamat IP.
                  </p>
                </>
              ) : null}
            </article>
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

          <section className={styles.teacherPanel} id="teachers">
            <div className={styles.teacherIcon}><GraduationCap size={21} aria-hidden="true" /></div>
            <div><h2>Tim pengajar</h2><p>Data pengajar dapat dikelola dari dashboard setelah sistem admin terhubung.</p></div>
            <span className={styles.teacherCount}>2 pengajar <ArrowDownRight size={15} aria-hidden="true" /></span>
          </section>

          <footer className={styles.pageFooter} id="settings">
            <span>© Bimbel Mandiri Miss Yuni</span>
            <span>Dashboard Pengelola</span>
          </footer>
            </>
          )}
        </div>
      </main>
      <Dialog
        open={logoutDialogOpen}
        onOpenChange={handleLogoutDialogOpenChange}
      >
        <DialogContent
          title={
            logoutComplete
              ? "Berhasil keluar"
              : isLoggingOut
                ? "Sedang keluar..."
                : "Keluar dari akun?"
          }
          description={
            logoutComplete
              ? "Sesi admin Anda sudah berakhir."
              : isLoggingOut
                ? "Mohon tunggu, sesi Anda sedang diakhiri."
                : "Anda yakin ingin keluar dari dashboard?"
          }
          className={styles.logoutDialog}
        >
          <div className={styles.logoutDialogBody}>
            {logoutComplete ? (
              <>
                <span className={styles.logoutSuccessIcon}>
                  <CheckCircle2 size={30} aria-hidden="true" />
                </span>
                <p role="status">
                  Anda berhasil keluar dari akun. Mengalihkan ke halaman login...
                </p>
              </>
            ) : (
              <>
                {isLoggingOut ? (
                  <p className={styles.logoutProgress} role="status">
                    Mengamankan sesi dan mengeluarkan akun...
                  </p>
                ) : (
                  <p>Anda perlu masuk kembali untuk mengakses dashboard.</p>
                )}
                {logoutError ? (
                  <p className={styles.logoutError} role="alert">{logoutError}</p>
                ) : null}
                <div className={styles.logoutDialogActions}>
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={isLoggingOut}
                    onClick={() => setLogoutDialogOpen(false)}
                  >
                    Batal
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    loading={isLoggingOut}
                    onClick={logout}
                  >
                    {isLoggingOut ? "Sedang keluar..." : "Ya, keluar"}
                  </Button>
                </div>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
