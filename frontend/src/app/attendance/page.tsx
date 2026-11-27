"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/components/Providers";
import { apiFetch } from "@/lib/api";
import { X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { AnimatedBar, EASE_EDITORIAL, MotionCard } from "@/components/Motion";

const MONTHS = [
  { key: "2026-08", label: "August 2026", year: 2026, monthIdx: 7 },
  { key: "2026-09", label: "September 2026", year: 2026, monthIdx: 8 },
  { key: "2026-10", label: "October 2026", year: 2026, monthIdx: 9 },
  { key: "2026-11", label: "November 2026", year: 2026, monthIdx: 10 },
  { key: "2026-12", label: "December 2026", year: 2026, monthIdx: 11 },
];

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function getDayColor(attended: number, held: number, isWeekend: boolean, isHoliday: boolean): { bg: string; text: string; label: string } {
  if (isWeekend || isHoliday || held === 0) {
    return { bg: "bg-white", text: "text-primary", label: isWeekend ? "Weekend Holiday" : "Holiday / No classes" };
  }
  if (attended === held) {
    return { bg: "bg-[#E6F4EA] border-[#CEEAD6]", text: "text-[#137333]", label: "All attended" };
  }
  if (attended === 0) {
    return { bg: "bg-[#FCE8E6] border-[#FAD2CF]", text: "text-[#C5221F]", label: "0 attended" };
  }
  const ratio = attended / held;
  if (ratio >= 0.70) {
    return { bg: "bg-[#FEF7E0] border-[#FEEFC3]", text: "text-[#B06000]", label: "3/4 attended" };
  }
  if (ratio >= 0.45) {
    return { bg: "bg-[#FFF0D4] border-[#FFE0B2]", text: "text-[#B06000]", label: "2/4 attended" };
  }
  return { bg: "bg-[#FFE7D9] border-[#FFCCBC]", text: "text-[#C5221F]", label: "1/4 attended" };
}

export default function AttendancePage() {
  const { student } = useAuth();
  const [data, setData] = useState<any>(null);
  const [holidays, setHolidays] = useState<Record<string, string>>({});
  const [selectedMonth, setSelectedMonth] = useState(MONTHS[3]); // November 2026
  const [selectedDay, setSelectedDay] = useState<any>(null);

  useEffect(() => {
    if (!student) return;
    apiFetch("/api/attendance", student.usn).then(setData).catch(() => {});
    apiFetch<{ holidays: Record<string, string> }>("/api/holidays", student.usn)
      .then((h) => setHolidays(h.holidays || {}))
      .catch(() => {});
  }, [student]);

  const monthStats = data?.months?.[selectedMonth.key];

  // Build calendar grid (Su=0 .. Sa=6)
  const daysInMonth = new Date(selectedMonth.year, selectedMonth.monthIdx + 1, 0).getDate();
  const startOffset = new Date(selectedMonth.year, selectedMonth.monthIdx, 1).getDay();

  const cells: (number | null)[] = [
    ...Array(startOffset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  return (
    <AppShell>
      <div className="space-y-8">
        {/* Page heading */}
        <div>
          <h1 className="text-2xl font-bold text-primary">Attendance Ledger</h1>
          <p className="text-sm text-muted mt-0.5">
            {data
              ? `${data.name} · ${data.section} · Overall ${data.total_attended} / ${data.total_held} sessions (${data.overall_percentage}%)`
              : "Loading attendance…"}
          </p>
        </div>
        {/* Monthly Calendar Card */}
        <div className="bg-card border border-secondary rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-medium text-primary">
                Monthly Attendance Calendar
              </h2>
              <p className="text-xs font-mono text-slate-600 mt-0.5">
                {monthStats
                  ? `${selectedMonth.label}: ${monthStats.attended} / ${monthStats.held} sessions (${monthStats.percentage}%) · ${monthStats.days_missed} full-day absences`
                  : `${selectedMonth.label}: No sessions held`}
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {MONTHS.map((m) => (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => {
                    setSelectedMonth(m);
                    setSelectedDay(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    selectedMonth.key === m.key
                      ? "bg-primary text-card border-primary"
                      : "bg-canvas text-primary border-secondary hover:bg-secondary/30"
                  }`}
                >
                  {m.label.split(" ")[0].slice(0, 3)}
                </button>
              ))}
            </div>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-2">
            {WEEKDAYS.map((wd) => (
              <div
                key={wd}
                className="text-center text-xs font-mono text-slate-600 py-1"
              >
                {wd}
              </div>
            ))}

            {cells.map((dayNum, idx) => {
              if (dayNum === null) {
                return <div key={`empty-${idx}`} className="h-16 sm:h-20" />;
              }
              const iso = `${selectedMonth.key}-${String(dayNum).padStart(2, "0")}`;
              const dayInfo = data?.daily?.[iso];
              const held = dayInfo?.held || 0;
              const attended = dayInfo?.attended || 0;
              const holidayName = holidays[iso];
              const jsDay = new Date(selectedMonth.year, selectedMonth.monthIdx, dayNum).getDay();
              const isWeekend = jsDay === 0 || jsDay === 6;
              const style = getDayColor(attended, held, isWeekend, Boolean(holidayName));
              const isToday = iso === "2026-11-27";

              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() =>
                    setSelectedDay(
                      dayInfo || {
                        date: iso,
                        weekday: new Date(iso + "T00:00:00").toLocaleDateString("en-US", {
                          weekday: "long",
                        }),
                        attended: 0,
                        held: 0,
                        holiday: holidayName || (isWeekend ? "Weekend Holiday" : null),
                        slots: [],
                      }
                    )
                  }
                  className={`h-16 sm:h-20 rounded-xl border p-2 flex flex-col justify-between text-left transition-all ${
                    isToday
                      ? "bg-[#0D1B35] text-white border-[#0D1B35]"
                      : `${style.bg} ${style.text} border-border`
                  } hover:ring-2 hover:ring-primary/30`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-xs font-mono font-semibold">{dayNum}</span>
                    {held > 0 && !isWeekend && (
                      <span className={`text-[11px] font-mono tabular-nums ${isToday ? "text-white/90" : "text-slate-600"}`}>
                        {attended}/{held}
                      </span>
                    )}
                  </div>
                  {held === 0 && (holidayName || isWeekend) && (
                    <span className={`text-[10px] leading-tight truncate w-full ${holidayName ? "text-[#2E7D32] font-medium" : "text-muted"}`}>
                      {holidayName || "Weekend"}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Color Legend */}
          <div className="pt-3 border-t border-border flex flex-wrap items-center gap-4 text-xs text-slate-700">
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded bg-[#E6F4EA] border border-[#CEEAD6] inline-block" />
              All attended
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded bg-[#FEF7E0] border border-[#FEEFC3] inline-block" />
              3/4 attended
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded bg-[#FFF0D4] border border-[#FFE0B2] inline-block" />
              2/4 attended
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded bg-[#FFE7D9] border border-[#FFCCBC] inline-block" />
              1/4 attended
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded bg-[#FCE8E6] border border-[#FAD2CF] inline-block" />
              0 attended
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded bg-white border border-border inline-block" />
              Sat / Sun / Holiday
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded bg-[#0D1B35] inline-block" />
              Today
            </span>
          </div>
        </div>

        {/* Click-to-Inspect Day Drawer/Popover */}
        <AnimatePresence>
          {selectedDay && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.99 }}
              transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
              className="bg-card border border-primary/40 rounded-xl p-6 space-y-4 shadow-card"
            >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-lg font-medium text-primary">
                  {selectedDay.date} · {selectedDay.weekday}
                </h3>
                <p className="text-xs font-mono text-slate-600">
                  {selectedDay.held > 0
                    ? `${selectedDay.attended} / ${selectedDay.held} classes attended`
                    : selectedDay.holiday
                    ? `Campus Holiday: ${selectedDay.holiday}`
                    : "No classes scheduled"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDay(null)}
                className="p-1.5 rounded-lg border border-secondary bg-canvas text-primary hover:bg-secondary/30"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            {selectedDay.slots && selectedDay.slots.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {selectedDay.slots.map((sl: any, i: number) => (
                  <div
                    key={i}
                    className="p-3.5 rounded-lg bg-canvas border border-secondary flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs font-mono text-slate-600">
                        Class {sl.slot} · {sl.code}
                      </div>
                      <div className="text-sm font-medium text-primary">
                        {sl.title}
                      </div>
                      <div className="text-xs text-slate-600">
                        {sl.instructor} · {sl.type}
                      </div>
                    </div>
                    <span
                      className={`text-xs font-mono px-2.5 py-1 rounded font-medium ${
                        sl.status === "Present"
                          ? "bg-[#2E7D32]/15 text-[#2E7D32]"
                          : "bg-accent/15 text-accent"
                      }`}
                    >
                      {sl.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Subject-Wise Attendance Cards */}
        <div className="space-y-4">
          <div>
            <h2 className="font-display text-xl font-medium text-primary">
              Subject-Wise Attendance
            </h2>
            <p className="text-xs text-slate-600">
              Calculated from Excel session logs mapped to {student?.section} timetable
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {(data?.subjects || []).map((s: any) => (
              <div
                key={s.subject}
                className="bg-card border border-secondary rounded-xl p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-mono text-accent">{s.code}</div>
                    <h3 className="text-base font-medium text-primary mt-0.5">
                      {s.subject}
                    </h3>
                    <div className="text-xs text-slate-600">{s.instructor}</div>
                  </div>
                  <div className="text-right">
                    <div
                      className={`text-2xl font-mono font-semibold tabular-nums ${
                        s.is_safe ? "text-primary" : "text-accent"
                      }`}
                    >
                      {s.percentage}%
                    </div>
                    <div className="text-xs font-mono text-slate-600 tabular-nums">
                      {s.attended} / {s.held}
                    </div>
                  </div>
                </div>

                {/* Progress bar with 75% marker */}
                <div className="relative h-2.5 bg-canvas border border-secondary rounded-full overflow-hidden">
                  <AnimatedBar
                    percent={s.percentage}
                    className={`h-full ${s.is_safe ? "bg-green" : "bg-accent"}`}
                  />
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-primary"
                    style={{ left: "75%" }}
                    title="75% minimum threshold"
                  />
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span
                    className={`text-xs px-2.5 py-1 rounded border ${
                      s.is_safe
                        ? "bg-green/10 border-green/30 text-green"
                        : "bg-accent/10 border-accent/30 text-accent"
                    }`}
                  >
                    {s.status_text}
                  </span>
                  <span className="text-[11px] font-mono text-slate-500">
                    75% min
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
