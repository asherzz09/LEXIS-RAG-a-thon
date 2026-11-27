"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/components/Providers";
import { apiFetch } from "@/lib/api";
import { ChevronDown, ChevronUp } from "lucide-react";

export default function SyllabusPage() {
  const { student } = useAuth();
  const [courses, setCourses] = useState<any[]>([]);
  const [activeCode, setActiveCode] = useState<string>("BTBC112");
  const [showPlan, setShowPlan] = useState(false);

  useEffect(() => {
    if (!student) return;
    apiFetch<{ courses: any[] }>("/api/syllabus", student.usn)
      .then((d) => setCourses(d.courses || []))
      .catch(() => {});
  }, [student]);

  const active = courses.find((c) => c.code === activeCode) || courses[0];

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Page heading */}
        <div>
          <h1 className="text-2xl font-bold text-primary">Curriculum</h1>
          <p className="text-sm text-muted mt-0.5">Semester 1 · S-VYASA Regulation 2026 Course Structure</p>
        </div>
        {/* Course Selector Tabs */}
        <div className="flex flex-wrap gap-2">
          {courses.map((c) => (
            <button
              key={c.code}
              type="button"
              onClick={() => {
                setActiveCode(c.code);
                setShowPlan(false);
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors ${
                active?.code === c.code
                  ? "bg-primary text-card border-primary"
                  : "bg-card text-primary border-secondary hover:bg-secondary/30"
              }`}
            >
              <span className="font-mono mr-1.5">{c.code}</span>
              {c.title.split(" - ")[0].split(" Using ")[0]}
            </button>
          ))}
        </div>

        {active && (
          <div className="space-y-6">
            {/* Course Header & Credit Structure */}
            <div className="bg-card border border-secondary rounded-xl p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="text-xs font-mono text-accent">
                    {active.doc_code} · {active.regulation} · Instructor: {active.instructor}
                  </div>
                  <h2 className="font-display text-2xl font-medium text-primary mt-1">
                    {active.title}
                  </h2>
                </div>
                <div className="flex items-center gap-2 font-mono text-xs bg-canvas border border-secondary rounded-lg px-3.5 py-2">
                  <span>L:{active.credits.L}</span>
                  <span>T:{active.credits.T}</span>
                  <span>P:{active.credits.P}</span>
                  <span className="font-semibold text-accent">
                    C:{active.credits.C}
                  </span>
                  <span className="text-slate-500">·</span>
                  <span>{active.credits.hours_per_week} hrs/wk</span>
                  <span className="text-slate-500">·</span>
                  <span>{active.credits.total_hours}h total</span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
                <div>
                  <h3 className="text-xs font-mono text-slate-600 mb-2">
                    Course Objectives
                  </h3>
                  <ol className="space-y-1.5 text-xs text-slate-700 list-decimal list-inside leading-relaxed">
                    {active.objectives.map((obj: string, i: number) => (
                      <li key={i}>{obj}</li>
                    ))}
                  </ol>
                </div>
                <div>
                  <h3 className="text-xs font-mono text-slate-600 mb-2">
                    Course Outcomes (Bloom&apos;s Taxonomy)
                  </h3>
                  <div className="space-y-1.5">
                    {active.outcomes.map((co: any) => (
                      <div
                        key={co.co}
                        className="text-xs p-2 rounded bg-canvas border border-secondary flex items-start justify-between gap-2"
                      >
                        <span>
                          <strong className="font-mono text-primary mr-1.5">
                            {co.co}:
                          </strong>
                          {co.description}
                        </span>
                        <span className="font-mono text-[11px] text-accent shrink-0">
                          {co.bloom}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Modules */}
            <div className="space-y-3">
              <h3 className="font-display text-xl font-medium text-primary">
                Course Modules
              </h3>
              {active.modules.map((mod: any) => (
                <div
                  key={mod.module}
                  className="bg-card border border-secondary rounded-xl p-5 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-base font-medium text-primary">
                      Module {mod.module}: {mod.title}
                    </h4>
                    <div className="text-xs font-mono text-slate-600 flex items-center gap-2">
                      <span>{mod.co}</span>
                      <span>·</span>
                      <span>BT {mod.bt}</span>
                      <span>·</span>
                      <span className="text-accent">{mod.hours}</span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {mod.topics}
                  </p>
                  <div className="text-xs bg-canvas border border-secondary rounded-lg px-3 py-2 text-primary">
                    <span className="font-medium">Activity:</span> {mod.activity}
                  </div>
                </div>
              ))}
            </div>

            {/* Expandable Lecture / Practical Plan */}
            {active.lecture_plan && active.lecture_plan.length > 0 && (
              <div className="bg-card border border-secondary rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowPlan(!showPlan)}
                  className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-canvas/60 transition-colors"
                >
                  <div>
                    <h3 className="font-display text-lg font-medium text-primary">
                      Detailed Lecture & Practical Plan ({active.lecture_plan.length} sessions)
                    </h3>
                    <p className="text-xs text-slate-600">
                      Click to {showPlan ? "collapse" : "expand"} full session-by-session plan
                    </p>
                  </div>
                  {showPlan ? (
                    <ChevronUp className="w-4 h-4 text-primary" strokeWidth={1.5} />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-primary" strokeWidth={1.5} />
                  )}
                </button>

                {showPlan && (
                  <div className="border-t border-secondary overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-canvas border-b border-secondary font-mono text-slate-600">
                          <th className="py-2.5 px-4">No</th>
                          <th className="py-2.5 px-4">Module</th>
                          <th className="py-2.5 px-4">Topic / Practical Title</th>
                          <th className="py-2.5 px-4 text-right">Hrs</th>
                          <th className="py-2.5 px-4 text-right">BT</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-secondary/60">
                        {active.lecture_plan.map((lp: any) => (
                          <tr key={lp.no}>
                            <td className="py-2.5 px-4 font-mono font-medium text-accent">
                              {lp.no}
                            </td>
                            <td className="py-2.5 px-4 font-mono text-slate-600">
                              M{lp.module}
                            </td>
                            <td className="py-2.5 px-4 text-primary">{lp.topic}</td>
                            <td className="py-2.5 px-4 font-mono text-right">
                              {lp.hours}
                            </td>
                            <td className="py-2.5 px-4 font-mono text-right text-slate-600">
                              {lp.bt}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* Learning Resources */}
            <div className="bg-card border border-secondary rounded-xl p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-xs font-mono text-slate-600 mb-2">
                  Textbooks & Reference Books
                </h3>
                <ul className="space-y-1.5 text-xs text-slate-700 list-disc list-inside">
                  {[
                    ...(active.resources?.textbooks || []),
                    ...(active.resources?.reference_books || []),
                  ].map((b: string, i: number) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-xs font-mono text-slate-600 mb-2">
                  Online Resources
                </h3>
                <ul className="space-y-1.5 text-xs text-slate-700 list-disc list-inside">
                  {(active.resources?.online || []).map((r: string, i: number) => (
                    <li key={i} className="break-all">
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
