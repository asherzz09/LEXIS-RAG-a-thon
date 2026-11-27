"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/components/Providers";
import { apiFetch } from "@/lib/api";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  CheckSquare,
  Award,
  GraduationCap,
  Clock,
  MapPin,
  Bell,
} from "lucide-react";
import {
  StaggerContainer,
  StaggerItem,
  MotionCard,
  AnimatedBar,
  AnimatedCounter,
} from "@/components/Motion";

export default function DashboardPage() {
  const { student } = useAuth();
  const [attendance, setAttendance] = useState<any>(null);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [timetable, setTimetable] = useState<any>(null);
  const [ia2, setIa2] = useState<any>(null);

  useEffect(() => {
    if (!student) return;
    apiFetch("/api/attendance", student.usn).then(setAttendance).catch(() => {});
    apiFetch<{ assignments: any[] }>("/api/assignments", student.usn)
      .then((d) => setAssignments(d.assignments))
      .catch(() => {});
    apiFetch("/api/timetable", student.usn).then(setTimetable).catch(() => {});
    apiFetch("/api/ia2", student.usn).then(setIa2).catch(() => {});
  }, [student]);

  const pending = assignments.filter((a) => !a.completed);
  const completedCount = assignments.filter((a) => a.completed).length;
  const fridaySlots = timetable?.days?.Friday || {};
  const mondaySlots = timetable?.days?.Monday || {};
  const nextExam = ia2?.exams?.[0];

  return (
    <AppShell>
      <StaggerContainer className="space-y-5 max-w-4xl">
        {/* Greeting Header */}
        <StaggerItem>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-[#0D1B35] tracking-tight">
                Hello {student?.name.split(" ")[0]}
              </h1>
              <p className="text-sm text-[#5A6E87]">
                {student?.section} · {timetable?.classroom || "BST Bengaluru"} · Let&apos;s learn something new today!
              </p>
            </div>
            <Link
              href="/ia2"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0D1B35] text-white text-xs font-semibold hover:bg-[#273E5F] transition-colors self-start sm:self-center shadow-sm"
            >
              <GraduationCap className="w-4 h-4 text-[#CBD5E1]" />
              IA-2 starts 3 Dec (EVS)
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </StaggerItem>

        {/* Top 4-Card KPI Strip (Reference 2 & 3 style) */}
        <StaggerItem>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            <Link href="/attendance">
              <MotionCard className="bg-white rounded-xl2 border border-[#AEBFD1]/70 p-4 shadow-card h-full">
                <div className="flex items-center justify-between text-xs text-[#5A6E87] mb-2">
                  <span className="font-medium">Attendance</span>
                  <CalendarCheck className="w-4 h-4 text-[#273E5F]" />
                </div>
                <div className="text-2xl font-bold text-[#0D1B35] font-mono tabular-nums">
                  {attendance ? (
                    <AnimatedCounter value={attendance.overall_percentage} decimals={1} suffix="%" />
                  ) : (
                    "—"
                  )}
                </div>
                <div className="w-full h-1.5 bg-canvas rounded-full mt-2.5 overflow-hidden border border-border/50">
                  <AnimatedBar
                    percent={attendance?.overall_percentage || 0}
                    className="h-full bg-[#273E5F] rounded-full"
                  />
                </div>
                <div className="text-[11px] text-[#5A6E87] mt-1.5">
                  {attendance ? `${attendance.total_attended}/${attendance.total_held} sessions` : "Loading…"}
                </div>
              </MotionCard>
            </Link>

            <Link href="/assignments">
              <MotionCard className="bg-white rounded-xl2 border border-[#AEBFD1]/70 p-4 shadow-card h-full">
                <div className="flex items-center justify-between text-xs text-[#5A6E87] mb-2">
                  <span className="font-medium">Homework</span>
                  <CheckSquare className="w-4 h-4 text-[#273E5F]" />
                </div>
                <div className="text-2xl font-bold text-[#0D1B35] font-mono tabular-nums">
                  {completedCount}/{assignments.length || 6}
                </div>
                <div className="w-full h-1.5 bg-canvas rounded-full mt-2.5 overflow-hidden border border-border/50">
                  <AnimatedBar
                    percent={assignments.length ? (completedCount / assignments.length) * 100 : 0}
                    className="h-full bg-[#5A6E87] rounded-full"
                  />
                </div>
                <div className="text-[11px] text-[#5A6E87] mt-1.5">
                  {pending.length} pending tasks
                </div>
              </MotionCard>
            </Link>

            <Link href="/results">
              <MotionCard className="bg-white rounded-xl2 border border-[#AEBFD1]/70 p-4 shadow-card h-full">
                <div className="flex items-center justify-between text-xs text-[#5A6E87] mb-2">
                  <span className="font-medium">IA-1 Score</span>
                  <Award className="w-4 h-4 text-[#273E5F]" />
                </div>
                <div className="text-2xl font-bold text-[#0D1B35] font-mono tabular-nums">
                  {student ? <AnimatedCounter value={student.ia1_overall_pct} suffix="%" /> : "—"}
                </div>
                <div className="w-full h-1.5 bg-[#F6F9FC] rounded-full mt-2.5 overflow-hidden">
                  <AnimatedBar
                    percent={student?.ia1_overall_pct || 0}
                    className="h-full bg-[#059669] rounded-full"
                  />
                </div>
                <div className="text-[11px] text-[#5A6E87] mt-1.5">
                  {student ? `${student.ia1_total}/180 · +${student.vs_section} vs Sec` : ""}
                </div>
              </MotionCard>
            </Link>

            <Link href="/ia2">
              <MotionCard className="bg-[#0D1B35] rounded-xl2 border border-[#273E5F] p-4 shadow-card text-white h-full">
                <div className="flex items-center justify-between text-xs text-[#9DB2C6] mb-2">
                  <span className="font-medium">IA-2 Exams</span>
                  <GraduationCap className="w-4 h-4 text-[#9DB2C6]" />
                </div>
                <div className="text-2xl font-bold font-mono tabular-nums text-white">
                  {ia2?.exams?.length || 7} Papers
                </div>
                <div className="text-[11px] text-[#CBD5E1] mt-2">
                  {nextExam ? `Next: ${nextExam.subject} (3 Dec)` : "Dec 3 – Dec 9, 2026"}
                </div>
                <div className="text-[11px] font-semibold text-[#9DB2C6] mt-1.5 inline-flex items-center gap-1 hover:text-white transition-colors">
                  Open Schedule <ArrowRight className="w-3 h-3" />
                </div>
              </MotionCard>
            </Link>
          </div>
        </StaggerItem>

        {/* Classes Card (Reference 1 style: ONGOING / UP NEXT + HAPPENING LATER) */}
        <StaggerItem>
          <div className="bg-white rounded-xl2 border border-[#AEBFD1]/70 shadow-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0D1B35]">Classes</h2>
              <Link
                href="/timetable"
                className="text-xs font-semibold text-[#273E5F] hover:text-[#0D1B35] inline-flex items-center gap-1"
              >
                View full timetable <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Slot 1 */}
              {fridaySlots[1] && (
                <div className="rounded-xl border border-[#AEBFD1]/80 bg-[#F6F9FC]/60 p-4 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-[#273E5F] font-semibold">
                        Today · Slot 1
                      </span>
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-white border border-[#AEBFD1] text-[#0D1B35]">
                        {fridaySlots[1].code}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-[#0D1B35]">
                      {fridaySlots[1].title}
                    </h3>
                    <div className="text-xs text-[#5A6E87] mt-1.5 space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" /> {timetable?.slot_times?.[1]} · {fridaySlots[1].instructor}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5" /> {timetable?.classroom}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 pt-1">
                    <Link
                      href="/timetable"
                      className="flex-1 text-center py-2 rounded-lg bg-[#0D1B35] text-white text-xs font-semibold hover:bg-[#273E5F] transition-colors"
                    >
                      View Class
                    </Link>
                    <Link
                      href="/syllabus"
                      className="flex-1 text-center py-2 rounded-lg bg-white border border-[#AEBFD1] text-[#0D1B35] text-xs font-semibold hover:bg-[#F6F9FC] transition-colors"
                    >
                      Syllabus
                    </Link>
                  </div>
                </div>
              )}

              {/* Up Next (Monday Slot 1) */}
              {mondaySlots[1] && (
                <div className="rounded-xl border border-[#AEBFD1]/80 bg-white p-4 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-[#5A6E87] font-semibold">
                        Up Next · Mon
                      </span>
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#F6F9FC] border border-[#AEBFD1] text-[#0D1B35]">
                        {mondaySlots[1].code}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-[#0D1B35]">
                      {mondaySlots[1].title}
                    </h3>
                    <div className="text-xs text-[#5A6E87] mt-1.5 space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" /> {timetable?.slot_times?.[1]} · {mondaySlots[1].instructor}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5" /> {timetable?.classroom}
                      </div>
                    </div>
                  </div>
                  <Link
                    href="/ia2"
                    className="w-full text-center py-2 rounded-lg border border-[#AEBFD1] bg-[#F6F9FC] text-[#0D1B35] text-xs font-semibold hover:bg-[#AEBFD1]/20 transition-colors"
                  >
                    Check IA-2 Coverage
                  </Link>
                </div>
              )}
            </div>

            {/* Happening later today */}
            <div className="pt-1">
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#5A6E87] mb-2">
                Other Friday Slots
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {[2, 3, 4].map((slotNum) => {
                  const sl = fridaySlots[slotNum];
                  if (!sl) return null;
                  return (
                    <div
                      key={slotNum}
                      className="rounded-xl border border-[#AEBFD1]/60 bg-[#F6F9FC]/50 p-3"
                    >
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className="text-xs font-bold text-[#0D1B35] truncate">
                          {sl.subject}
                        </span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white border border-[#AEBFD1]/70 text-[#273E5F] shrink-0">
                          {sl.code}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#5A6E87]">
                        {timetable?.slot_times?.[slotNum]}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </StaggerItem>

        {/* Bottom 2-Column Row: Pending Assignments + Notifications/Reminders */}
        <StaggerItem>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Homework Progress */}
            <div className="bg-white rounded-xl2 border border-[#AEBFD1]/70 shadow-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#0D1B35]">Homework Progress</h2>
                <Link href="/assignments" className="text-xs font-semibold text-[#273E5F] hover:text-[#0D1B35]">
                  View all
                </Link>
              </div>
              <div className="space-y-2.5">
                {pending.slice(0, 3).map((a) => (
                  <Link
                    key={a.id}
                    href="/assignments"
                    className="block p-3 rounded-xl border border-[#AEBFD1]/60 bg-[#F6F9FC]/60 hover:bg-[#F6F9FC] transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#0D1B35] truncate">{a.title}</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white border border-[#AEBFD1] text-[#273E5F] shrink-0">
                        {a.due_date}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#5A6E87] mt-0.5">{a.subject} · {a.course_code}</div>
                  </Link>
                ))}
                {pending.length === 0 && (
                  <p className="text-xs text-[#5A6E87]">All assignments completed.</p>
                )}
              </div>
            </div>

            {/* Campus Notices & Upcoming */}
            <div className="bg-white rounded-xl2 border border-[#AEBFD1]/70 shadow-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#0D1B35]">Campus Notices</h2>
                <Link href="/ia2" className="text-xs font-semibold text-[#273E5F] hover:text-[#0D1B35]">
                  Academic Calendar
                </Link>
              </div>
              <div className="space-y-2.5">
                <div className="p-3 rounded-xl border border-[#AEBFD1]/60 bg-[#F6F9FC]/60 flex items-start gap-2.5">
                  <Bell className="w-4 h-4 text-[#0D1B35] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-bold text-[#0D1B35]">IA-2 Exam Window (Dec 3 – Dec 9)</div>
                    <div className="text-[11px] text-[#5A6E87] mt-0.5">
                      Report 15 mins prior. EVS (3 Dec), Yoga (4 Dec), Web Dev &amp; Ent (7 Dec), Agentic AI &amp; Maths (8 Dec), Java DSA (9 Dec).
                    </div>
                  </div>
                </div>
                <div className="p-3 rounded-xl border border-[#AEBFD1]/60 bg-[#F6F9FC]/60 flex items-start gap-2.5">
                  <Bell className="w-4 h-4 text-[#273E5F] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-bold text-[#0D1B35]">Christmas Break · Dec 25 – 27</div>
                    <div className="text-[11px] text-[#5A6E87] mt-0.5">
                      Next 3-day holiday stretch (Christmas Day + Saturday &amp; Sunday).
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </StaggerItem>
      </StaggerContainer>
    </AppShell>
  );
}
