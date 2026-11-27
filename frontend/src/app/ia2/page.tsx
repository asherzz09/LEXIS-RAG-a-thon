"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/components/Providers";
import { apiFetch } from "@/lib/api";
import {
  Calendar,
  AlertTriangle,
  BookOpen,
  Clock,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Sparkles,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { EASE_EDITORIAL, MotionCard } from "@/components/Motion";

type TabType = "exams" | "priority" | "calendar";

function formatExamDate(iso: string) {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function IA2Page() {
  const { student } = useAuth();
  const [ia2, setIa2] = useState<any>(null);
  const [holidaysData, setHolidaysData] = useState<any>(null);
  const [tab, setTab] = useState<TabType>("exams");
  const [expandedId, setExpandedId] = useState<string | null>("ia2-webdev");
  const [semFilter, setSemFilter] = useState<"All" | "Odd" | "Even">("All");

  useEffect(() => {
    if (!student) return;
    apiFetch("/api/ia2", student.usn).then(setIa2).catch(() => {});
    apiFetch("/api/holidays", student.usn).then(setHolidaysData).catch(() => {});
  }, [student]);

  const exams: any[] = ia2?.exams || [];
  const priorityExams = exams.filter((e) => e.priority !== "normal");
  const displayedExams = tab === "priority" ? priorityExams : exams;

  const calendarEvents: any[] = (holidaysData?.academic_calendar || []).filter(
    (ev: any) => semFilter === "All" || ev.semester === semFilter
  );

  const rightPanel = (
    <div className="space-y-4">
      <div className="bg-canvas rounded-xl2 p-4 space-y-2.5 border border-border">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-accent">
          IA-2 Exam Window
        </div>
        <div className="text-lg font-bold text-primary">
          {ia2?.exam_window || "3rd Dec – 9th Dec 2026"}
        </div>
        <div className="text-xs text-muted leading-relaxed">
          Report to examination rooms at least <span className="font-semibold text-primary">15 minutes</span> prior to scheduled time.
        </div>
        <div className="pt-2 border-t border-border flex items-center justify-between text-xs">
          <span className="text-muted">Marks Freezing</span>
          <span className="font-mono font-semibold text-primary">16 Dec 2026</span>
        </div>
      </div>

      <div className="space-y-2.5">
        <h3 className="text-sm font-semibold text-primary">Quick Date Sheet</h3>
        <div className="space-y-2">
          {exams.map((ex) => (
            <button
              key={ex.id}
              type="button"
              onClick={() => {
                setTab("exams");
                setExpandedId(ex.id);
              }}
              className="w-full text-left flex items-center justify-between gap-2 p-2.5 rounded-xl bg-canvas hover:bg-border/50 transition-colors"
            >
              <div className="min-w-0">
                <div className="text-xs font-semibold text-primary truncate">
                  {ex.subject}
                </div>
                <div className="text-[11px] text-muted font-mono">
                  {formatExamDate(ex.date)} · {ex.day.slice(0, 3)}
                </div>
              </div>
              <span
                className={`text-[10px] font-mono px-2 py-0.5 rounded-md shrink-0 ${
                  ex.priority === "critical"
                    ? "bg-red-100 text-red-700"
                    : ex.priority === "high"
                    ? "bg-amber-100 text-amber-800"
                    : "bg-blue-50 text-blue-700"
                }`}
              >
                {ex.days_left}d left
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <AppShell rightPanel={rightPanel}>
      <div className="space-y-6 max-w-4xl">
        {/* Page Heading */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-full bg-accent/10 text-accent mb-2">
              <Sparkles className="w-3 h-3" />
              Internal Assessment – 2 · Batch 2026–27
            </div>
            <h1 className="text-2xl font-bold text-primary">
              IA-2 Exam Schedule &amp; Syllabus
            </h1>
            <p className="text-sm text-muted mt-0.5">
              Official Bosscoder × S-VYASA timetable (Dec 3 – Dec 9, 2026) &amp; Module 3–4 coverage
            </p>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-white rounded-xl2 shadow-card p-4 border border-border">
            <div className="text-[11px] text-muted uppercase tracking-wide">First Exam</div>
            <div className="text-xl font-bold text-primary mt-1 font-mono">3 Dec</div>
            <div className="text-xs text-muted mt-0.5">EVS (BTCH112) · In 6d</div>
          </div>
          <div className="bg-white rounded-xl2 shadow-card p-4 border border-border">
            <div className="text-[11px] text-muted uppercase tracking-wide">Total Papers</div>
            <div className="text-xl font-bold text-primary mt-1 font-mono">{exams.length || 7}</div>
            <div className="text-xs text-muted mt-0.5">Dec 3 – Dec 9, 2026</div>
          </div>
          <div className="bg-white rounded-xl2 shadow-card p-4 border border-border">
            <div className="text-[11px] text-muted uppercase tracking-wide">Priority Focus</div>
            <div className="text-xl font-bold text-accent mt-1 font-mono">{priorityExams.length}</div>
            <div className="text-xs text-muted mt-0.5">Below Sec Avg / 12</div>
          </div>
          <div className="bg-white rounded-xl2 shadow-card p-4 border border-border">
            <div className="text-[11px] text-muted uppercase tracking-wide">Next Holiday</div>
            <div className="text-xl font-bold text-[#2E7D32] mt-1 font-mono">25 Dec</div>
            <div className="text-xs text-muted mt-0.5">Christmas (3-day break)</div>
          </div>
        </div>

        {/* View Tabs */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab("exams")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
              tab === "exams"
                ? "bg-primary text-white shadow-sm"
                : "bg-white text-primary border border-border hover:bg-canvas"
            }`}
          >
            All IA-2 Exams ({exams.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("priority")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
              tab === "priority"
                ? "bg-accent text-white shadow-sm"
                : "bg-white text-primary border border-border hover:bg-canvas"
            }`}
          >
            Priority Focus ({priorityExams.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("calendar")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
              tab === "calendar"
                ? "bg-primary text-white shadow-sm"
                : "bg-white text-primary border border-border hover:bg-canvas"
            }`}
          >
            Academic Calendar &amp; Holidays
          </button>
        </div>

        {/* Exams & Syllabus View */}
        {tab !== "calendar" && (
          <div className="space-y-3">
            {displayedExams.length === 0 ? (
              <div className="bg-white rounded-xl2 shadow-card p-8 text-center border border-border">
                <CheckCircle2 className="w-8 h-8 text-[#2E7D32] mx-auto mb-2" />
                <p className="text-sm font-semibold text-primary">
                  All subjects are above Section Average in IA-1!
                </p>
                <p className="text-xs text-muted mt-1">
                  Switch to &ldquo;All IA-2 Exams&rdquo; to review Module 3 &amp; 4 syllabus for every paper.
                </p>
              </div>
            ) : (
              displayedExams.map((ex) => {
                const isOpen = expandedId === ex.id;
                return (
                  <div
                    key={ex.id}
                    className={`bg-white rounded-xl2 shadow-card border transition-all ${
                      ex.priority === "critical"
                        ? "border-accent/50"
                        : "border-border"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? null : ex.id)}
                      className="w-full p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left"
                    >
                      <div className="flex items-start gap-3.5">
                        <div className="w-12 h-12 rounded-xl bg-primary text-white flex flex-col items-center justify-center shrink-0">
                          <span className="text-[10px] uppercase opacity-75">
                            {new Date(ex.date + "T00:00:00").toLocaleDateString("en-US", { month: "short" })}
                          </span>
                          <span className="text-base font-bold font-mono leading-none">
                            {ex.date.slice(8, 10)}
                          </span>
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-canvas border border-border text-primary">
                              {ex.code}
                            </span>
                            <span className="text-[11px] font-mono text-muted">
                              {ex.day} · In {ex.days_left} days
                            </span>
                            {ex.priority === "critical" && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded bg-red-50 text-red-700 border border-red-200">
                                <AlertTriangle className="w-3 h-3" />
                                IA1: {ex.ia1_score}/30 (Below 12)
                              </span>
                            )}
                            {ex.priority === "high" && (
                              <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                                IA1: {ex.ia1_score}/30 (Below Sec Avg {ex.ia1_sec_avg})
                              </span>
                            )}
                            {ex.priority === "normal" && ex.ia1_score !== null && (
                              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-green-50 text-green-700">
                                IA1: {ex.ia1_score}/30
                              </span>
                            )}
                          </div>
                          <h3 className="text-base font-bold text-primary mt-1">
                            {ex.full_title}
                          </h3>
                          <p className="text-xs text-muted mt-0.5">
                            Faculty: {ex.instructor} · {ex.modules.length} module{ex.modules.length > 1 ? "s" : ""} covered
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 self-end sm:self-center text-xs font-semibold text-primary shrink-0">
                        <span>{isOpen ? "Hide Syllabus" : "View Syllabus"}</span>
                        {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </div>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.28, ease: EASE_EDITORIAL }}
                          className="overflow-hidden"
                        >
                          <div className="px-4 sm:px-5 pb-5 pt-2 border-t border-border space-y-3">
                            {ex.modules.map((m: any) => (
                              <div
                                key={m.module}
                                className="p-3.5 rounded-xl bg-canvas border border-border space-y-1.5"
                              >
                                <div className="flex items-center gap-2">
                                  <BookOpen className="w-3.5 h-3.5 text-accent shrink-0" />
                                  <span className="text-xs font-mono font-semibold text-accent">
                                    {m.module}
                                  </span>
                                  <span className="text-sm font-semibold text-primary">
                                    — {m.title}
                                  </span>
                                </div>
                                <p className="text-xs text-slate-700 leading-relaxed pl-5">
                                  {m.topics}
                                </p>
                              </div>
                            ))}
                            <div className="flex items-center gap-2 text-[11px] text-muted pt-1">
                              <Clock className="w-3.5 h-3.5" />
                              <span>{ex.reporting_note}</span>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Official Academic Calendar & Holidays View */}
        {tab === "calendar" && (
          <div className="bg-white rounded-xl2 shadow-card border border-border p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-primary flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-accent" />
                  Academic Calendar 2026–27 (BST × S-VYASA)
                </h2>
                <p className="text-xs text-muted mt-0.5">
                  Official government holidays, assessment windows &amp; marks freezing dates
                </p>
              </div>
              <div className="flex gap-1.5">
                {(["All", "Odd", "Even"] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSemFilter(s)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                      semFilter === s
                        ? "bg-primary text-white border-primary"
                        : "bg-canvas text-primary border-border"
                    }`}
                  >
                    {s === "All" ? "All" : `${s} Sem`}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-border text-muted font-mono uppercase text-[11px]">
                    <th className="py-2.5 pr-4">Date</th>
                    <th className="py-2.5 px-3">Semester</th>
                    <th className="py-2.5 px-3">Academic Activity / Holiday</th>
                    <th className="py-2.5 pl-3">Duration</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {calendarEvents.map((ev: any, idx: number) => (
                    <tr key={idx} className="hover:bg-canvas/60">
                      <td className="py-3 pr-4 font-mono font-semibold text-primary whitespace-nowrap">
                        {ev.date_label}
                      </td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded bg-canvas border border-border text-[11px] font-mono text-primary">
                          {ev.semester}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-medium text-primary">
                        <span
                          className={`inline-block w-2 h-2 rounded-full mr-2 ${
                            ev.category === "holiday"
                              ? "bg-[#2E7D32]"
                              : ev.category === "exam"
                              ? "bg-accent"
                              : "bg-blue-500"
                          }`}
                        />
                        {ev.activity}
                      </td>
                      <td className="py-3 pl-3 text-muted">{ev.duration}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
