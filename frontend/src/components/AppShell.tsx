"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "./Providers";
import { CopilotPanel } from "./CopilotPanel";
import { apiFetch } from "@/lib/api";
import { motion, AnimatePresence } from "framer-motion";
import { EASE_EDITORIAL } from "./Motion";
import {
  LayoutDashboard, CalendarCheck, Award, CheckSquare,
  Clock, BookOpen, Users, MessageSquare, LogOut,
  Star, Bell, Search, ChevronRight, ChevronLeft, ChevronDown,
  X, Menu, GraduationCap, Sun, Moon,
} from "lucide-react";

const NAV = [
  { href: "/",            label: "Home",           icon: LayoutDashboard },
  { href: "/ia2",         label: "IA-2 Exams",     icon: GraduationCap   },
  { href: "/attendance",  label: "Attendance",     icon: CalendarCheck   },
  { href: "/results",     label: "IA1 Results",    icon: Award           },
  { href: "/assignments", label: "Assignments",    icon: CheckSquare     },
  { href: "/timetable",   label: "Timetable",      icon: Clock           },
  { href: "/syllabus",    label: "Curriculum",     icon: BookOpen        },
  { href: "/faculty",     label: "Faculty",        icon: Users           },
  { href: "/copilot",     label: "Lexis AI",       icon: MessageSquare   },
];

const CALENDAR_MONTHS = [
  { year: 2026, month: 7,  label: "August",    key: "2026-08" },
  { year: 2026, month: 8,  label: "September", key: "2026-09" },
  { year: 2026, month: 9,  label: "October",   key: "2026-10" },
  { year: 2026, month: 10, label: "November",  key: "2026-11" },
  { year: 2026, month: 11, label: "December",  key: "2026-12" },
  { year: 2027, month: 0,  label: "January",   key: "2027-01" },
];

const HOLIDAY_DATES: Record<string, string> = {
  "2026-09-14": "Ganesh Chaturthi",
  "2026-10-02": "Gandhi Jayanthi",
  "2026-10-20": "Mahanavami & Ayudha Pooja",
  "2026-10-21": "Vijayadashami",
  "2026-11-10": "Balipadyami / Deepavali",
  "2026-12-25": "Christmas Day",
  "2027-01-01": "Kalpatharu Day",
  "2027-01-15": "Makar Sankranti",
  "2027-01-26": "Republic Day",
};

const IA2_DATES: Record<string, string> = {
  "2026-12-03": "IA-2: EVS",
  "2026-12-04": "IA-2: Yoga",
  "2026-12-07": "IA-2: Web Dev & Ent.",
  "2026-12-08": "IA-2: Agentic AI & Maths",
  "2026-12-09": "IA-2: Java DSA",
};

function getGradientTileClass(attended: number, held: number, isWeekend: boolean, isHoliday: boolean, isToday: boolean) {
  if (isToday) {
    return "bg-[#0D1B35] text-white font-semibold";
  }
  if (isWeekend || isHoliday || held === 0) {
    return "bg-transparent text-primary hover:bg-canvas";
  }
  if (attended === held) {
    return "bg-[#E6F4EA] text-[#137333] border border-[#CEEAD6] font-medium";
  }
  if (attended === 0) {
    return "bg-[#FCE8E6] text-[#C5221F] border border-[#FAD2CF] font-medium";
  }
  const ratio = attended / held;
  if (ratio >= 0.70) {
    return "bg-[#FEF7E0] text-[#B06000] border border-[#FEEFC3] font-medium";
  }
  if (ratio >= 0.45) {
    return "bg-[#FFF0D4] text-[#B06000] border border-[#FFE0B2] font-medium";
  }
  return "bg-[#FFE7D9] text-[#C5221F] border border-[#FFCCBC] font-medium";
}

function MiniCalendar({ usn }: { usn: string }) {
  const [idx, setIdx] = useState(3); // November 2026
  const [daily, setDaily] = useState<Record<string, any>>({});

  useEffect(() => {
    if (!usn) return;
    apiFetch<{ daily: Record<string, any> }>("/api/attendance", usn)
      .then((d) => setDaily(d.daily || {}))
      .catch(() => {});
  }, [usn]);

  const cur = CALENDAR_MONTHS[idx];
  const daysInMonth = new Date(cur.year, cur.month + 1, 0).getDate();
  const firstDaySun = new Date(cur.year, cur.month, 1).getDay(); // Su=0..Sa=6
  const cells: (number | null)[] = [
    ...Array(firstDaySun).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  const WEEKDAYS_SUN = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

  return (
    <div className="bg-white rounded-xl2 shadow-card p-4 border border-border">
      {/* Header matching reference: < [Month v] [Year v] > */}
      <div className="flex items-center justify-between gap-1.5 mb-3">
        <button
          type="button"
          disabled={idx === 0}
          onClick={() => setIdx((i) => Math.max(0, i - 1))}
          className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-canvas text-primary disabled:opacity-30 shrink-0"
          aria-label="Previous month"
        >
          <ChevronLeft className="w-3.5 h-3.5" strokeWidth={2} />
        </button>

        <div className="flex items-center gap-1.5 min-w-0">
          <div className="relative">
            <select
              value={idx}
              onChange={(e) => setIdx(Number(e.target.value))}
              aria-label="Select month"
              className="appearance-none bg-white border border-border rounded-full pl-3 pr-6 py-1 text-xs font-medium text-primary cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/15"
            >
              {CALENDAR_MONTHS.map((m, i) => (
                <option key={m.key} value={i}>
                  {m.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3 h-3 text-muted pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" />
          </div>

          <div className="inline-flex items-center gap-1 bg-white border border-border rounded-full px-2.5 py-1 text-xs font-medium text-primary">
            <span>{cur.year}</span>
          </div>
        </div>

        <button
          type="button"
          disabled={idx === CALENDAR_MONTHS.length - 1}
          onClick={() => setIdx((i) => Math.min(CALENDAR_MONTHS.length - 1, i + 1))}
          className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-canvas text-primary disabled:opacity-30 shrink-0"
          aria-label="Next month"
        >
          <ChevronRight className="w-3.5 h-3.5" strokeWidth={2} />
        </button>
      </div>

      {/* Su Mo Tu We Th Fr Sa */}
      <AnimatePresence mode="wait">
        <motion.div
          key={cur.key}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.22, ease: EASE_EDITORIAL }}
          className="grid grid-cols-7 gap-1"
        >
          {WEEKDAYS_SUN.map((d) => (
            <div key={d} className="text-center text-[11px] text-muted py-1 font-medium">
              {d}
            </div>
          ))}
          {cells.map((day, i) => {
            if (!day) return <div key={i} className="h-8" />;
            const iso = `${cur.year}-${String(cur.month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
            const jsDay = new Date(cur.year, cur.month, day).getDay();
            const isWeekend = jsDay === 0 || jsDay === 6;
            const isToday = iso === "2026-11-27";
            const holiday = HOLIDAY_DATES[iso];
            const exam = IA2_DATES[iso];
            const dayInfo = daily[iso];
            const held = dayInfo?.held || 0;
            const attended = dayInfo?.attended || 0;

            const tileClass = getGradientTileClass(attended, held, isWeekend, Boolean(holiday), isToday);
            const tooltip = exam
              ? `${exam}`
              : holiday
              ? `Holiday: ${holiday}`
              : isWeekend
              ? "Weekend Holiday"
              : held > 0
              ? `${attended}/${held} attended`
              : iso;

            return (
              <motion.div
                key={i}
                whileHover={{ scale: 1.08 }}
                transition={{ type: "spring", stiffness: 420, damping: 24 }}
                title={tooltip}
                className={`h-8 flex items-center justify-center text-xs rounded-lg cursor-default relative ${tileClass}`}
              >
                {day}
                {exam && !isToday && (
                  <span className="absolute bottom-0.5 w-1 h-1 rounded-full bg-accent" />
                )}
              </motion.div>
            );
          })}
        </motion.div>
      </AnimatePresence>

      <div className="flex items-center justify-between gap-2 mt-3 pt-2.5 border-t border-border text-[10px] text-muted">
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded bg-[#E6F4EA] border border-[#CEEAD6] inline-block" /> Full
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded bg-[#FEF7E0] border border-[#FEEFC3] inline-block" /> Partial
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded bg-[#FCE8E6] border border-[#FAD2CF] inline-block" /> Absent
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded bg-[#0D1B35] inline-block" /> Today
        </span>
      </div>
    </div>
  );
}

export function AppShell({ children, rightPanel }: { children: React.ReactNode; rightPanel?: React.ReactNode }) {
  const { student, loading, logout, theme, toggleTheme } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [copilotOpen, setCopilotOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!loading && !student) router.replace("/login");
  }, [loading, student, router]);

  if (loading || !student) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <img src="/images/bst-logo.png" alt="BST" className="w-12 h-12 animate-pulse" />
          <p className="text-sm text-muted">Loading BST Portal…</p>
        </div>
      </div>
    );
  }

  const initials = student.name.split(" ").map((n:string) => n[0]).join("").slice(0,2).toUpperCase();

  return (
    <div className="flex h-screen overflow-hidden bg-canvas">
      {/* ── LEFT SIDEBAR ── */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-48 bg-white shadow-card-md flex flex-col
        transform transition-transform duration-200
        ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
        lg:relative lg:translate-x-0 lg:flex
      `}>
        {/* Logo */}
        <div className="flex items-center gap-2.5 px-4 py-5 border-b border-border shrink-0">
          <img src="/images/bst-logo.png" alt="BST" className="w-9 h-9 object-contain" />
          <div className="leading-tight">
            <div className="text-[11px] font-bold text-primary tracking-wide uppercase">BOSSCODER</div>
            <div className="text-[9px] text-muted uppercase tracking-widest">School of Technology</div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors ${
                  active ? "text-white" : "text-muted hover:bg-canvas hover:text-primary"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="sidebar-active-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 bg-[#0D1B35] rounded-xl shadow-sm -z-0"
                  />
                )}
                <Icon className="w-4 h-4 shrink-0 relative z-10" strokeWidth={active ? 2 : 1.75} />
                <span className={`relative z-10 ${active ? "font-semibold" : "font-medium"}`}>{label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Bottom motivational card */}
        <div className="mx-3 mb-4 p-4 rounded-xl2 bg-[#0D1B35] text-white shadow-sm border border-[#273E5F]">
          <Star className="w-5 h-5 mb-2 text-[#9DB2C6]" strokeWidth={1.75} />
          <p className="text-xs font-semibold leading-snug mb-0.5">Keep learning,<br/>Keep building.</p>
          <p className="text-[10px] text-[#CBD5E1] leading-relaxed mb-3">Learn today, lead tomorrow at BST Bengaluru.</p>
          <Link href="/syllabus" className="inline-flex items-center gap-1 text-[11px] font-semibold bg-white/10 hover:bg-white/20 border border-white/20 px-3 py-1.5 rounded-lg transition-colors">
            Explore Courses <ChevronRight className="w-3 h-3" />
          </Link>
        </div>

        {/* User + logout */}
        <div className="border-t border-border px-3 py-3 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-xs font-bold shrink-0">{initials}</div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-primary truncate">{student.name.split(" ")[0]}</div>
              <div className="text-[10px] text-muted font-mono truncate">{student.usn}</div>
            </div>
          </div>
          <button onClick={() => { logout(); router.push("/login"); }}
            className="p-1.5 rounded-lg hover:bg-canvas text-muted hover:text-accent transition-colors">
            <LogOut className="w-3.5 h-3.5" strokeWidth={1.75} />
          </button>
        </div>
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && <div className="fixed inset-0 z-30 bg-black/30 lg:hidden" onClick={() => setMobileOpen(false)} />}

      {/* ── MAIN AREA ── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="bg-white/95 backdrop-blur-md border-b border-border px-4 lg:px-6 py-3 flex items-center gap-3 shrink-0">
          <button onClick={() => setMobileOpen(true)} className="lg:hidden p-2 rounded-lg hover:bg-canvas text-muted">
            <Menu className="w-4 h-4" strokeWidth={1.75} />
          </button>

          <div className="flex-1 relative max-w-md">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-muted" strokeWidth={1.5} />
            <input
              type="text"
              placeholder="Jump to IA-2, Attendance, Results, Syllabus..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm bg-canvas border border-border rounded-xl text-primary placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            <AnimatePresence>
              {search.trim().length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.98 }}
                  transition={{ duration: 0.16, ease: EASE_EDITORIAL }}
                  className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-border rounded-xl shadow-lg overflow-hidden z-50"
                >
                  {NAV.filter((n) => n.label.toLowerCase().includes(search.toLowerCase())).map((n) => {
                    const Icon = n.icon;
                    return (
                      <button
                        key={n.href}
                        type="button"
                        onClick={() => {
                          setSearch("");
                          router.push(n.href);
                        }}
                        className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-medium text-primary hover:bg-canvas text-left"
                      >
                        <Icon className="w-3.5 h-3.5 text-muted" />
                        <span>{n.label}</span>
                      </button>
                    );
                  })}
                  {NAV.filter((n) => n.label.toLowerCase().includes(search.toLowerCase())).length === 0 && (
                    <div className="px-3.5 py-2.5 text-xs text-muted">No matching section</div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex items-center gap-2.5 ml-auto">
            <motion.button
              type="button"
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
              onClick={toggleTheme}
              aria-label="Toggle dark or light theme"
              className="p-2 rounded-xl bg-canvas border border-border text-primary hover:border-accent transition-colors"
              title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {theme === "dark" ? (
                <Sun className="w-4 h-4 text-amber-400" strokeWidth={2} />
              ) : (
                <Moon className="w-4 h-4 text-[#273E5F]" strokeWidth={2} />
              )}
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setCopilotOpen(true)}
              className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 bg-[#0D1B35] text-white text-xs font-semibold rounded-xl hover:bg-[#273E5F] transition-colors shadow-sm"
            >
              <span className="w-4 h-4 rounded bg-white/20 text-white font-bold text-[10px] flex items-center justify-center">L</span>
              Ask Lexis
            </motion.button>
            <button className="relative p-2 rounded-xl hover:bg-canvas text-muted">
              <Bell className="w-4.5 h-4.5" strokeWidth={1.75} />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-accent rounded-full" />
            </button>
            <div className="flex items-center gap-2">
              <div className="text-right hidden sm:block">
                <div className="text-[10px] text-muted">Welcome Back</div>
                <div className="text-sm font-semibold text-primary">{student.name.split(" ")[0]}</div>
              </div>
              <div className="w-9 h-9 rounded-full bg-primary text-white flex items-center justify-center text-sm font-bold">{initials}</div>
            </div>
          </div>
        </header>

        {/* Content row */}
        <div className="flex-1 flex overflow-hidden">
          {/* Center scroll area */}
          <main className="flex-1 overflow-y-auto p-4 lg:p-6">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, ease: EASE_EDITORIAL }}
            >
              {children}
            </motion.div>
          </main>

          {/* Right panel */}
          <aside className="hidden xl:flex flex-col w-72 shrink-0 border-l border-border bg-white overflow-y-auto p-4 gap-4">
            {rightPanel || <DefaultRightPanel student={student} />}
          </aside>
        </div>
      </div>

      {/* Copilot drawer */}
      <AnimatePresence>
        {copilotOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0 bg-black/30 backdrop-blur-[2px]"
              onClick={() => setCopilotOpen(false)}
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 34 }}
              className="relative w-full max-w-md h-full bg-white shadow-xl flex flex-col p-4 gap-3"
            >
              <div className="flex justify-between items-center">
                <span className="font-semibold text-primary flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-primary text-secondary text-xs font-bold flex items-center justify-center">L</span>
                  Lexis AI
                </span>
                <button onClick={() => setCopilotOpen(false)} className="p-1.5 rounded-lg hover:bg-canvas">
                  <X className="w-4 h-4" strokeWidth={1.75} />
                </button>
              </div>
              <div className="flex-1 min-h-0"><CopilotPanel compact /></div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function DefaultRightPanel({ student }: { student: any }) {
  const upcomingClasses = [
    { code: "Java", title: "Programming for Problem Sol...", time: "30 Nov, 9:00 am",  color: "bg-orange-100 text-orange-600" },
    { code: "AI",   title: "AI Foundation - Introduction t...", time: "30 Nov, 11:00 am", color: "bg-blue-100 text-blue-600"   },
    { code: "Java", title: "Programming for Problem Sol...", time: "30 Nov, 2:00 pm",  color: "bg-orange-100 text-orange-600" },
  ];

  return (
    <>
      <div>
        <h3 className="text-sm font-semibold text-primary mb-3">Upcoming Classes</h3>
        <div className="space-y-3">
          {upcomingClasses.map((c, i) => (
            <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-canvas">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${c.color}`}>
                &lt;/&gt;
              </div>
              <div className="min-w-0">
                <div className="text-xs font-medium text-primary truncate">{c.title}</div>
                <div className="text-[11px] text-muted mt-0.5">{c.time}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <MiniCalendar usn={student?.usn || ""} />
    </>
  );
}
