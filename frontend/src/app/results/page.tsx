"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/components/Providers";
import { apiFetch } from "@/lib/api";
import { AnimatedBar, AnimatedCounter, MotionCard } from "@/components/Motion";

export default function ResultsPage() {
  const { student } = useAuth();
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    if (!student) return;
    apiFetch("/api/marks", student.usn).then(setData).catch(() => {});
  }, [student]);

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Page heading */}
        <div>
          <h1 className="text-2xl font-bold text-primary">My Results</h1>
          <p className="text-sm text-muted mt-0.5">
            {data
              ? `Internal Assessment 1 · 6 subjects · ${data.student.section}`
              : "Internal Assessment 1"}
          </p>
        </div>
        {/* 4 KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="bg-card border border-secondary rounded-xl p-5">
            <div className="text-3xl font-mono font-medium text-primary tabular-nums">
              {data ? `${data.student.ia1_overall_pct}%` : "—"}
            </div>
            <div className="text-xs font-medium text-primary mt-1">Overall Score</div>
            <div className="h-1 bg-canvas border border-secondary rounded-full mt-3 overflow-hidden">
              <div
                className="h-full bg-primary"
                style={{ width: `${data ? data.student.ia1_overall_pct : 0}%` }}
              />
            </div>
            <div className="text-xs font-mono text-slate-600 mt-2">
              {data ? `${data.student.ia1_total} of ${data.student.ia1_max} marks` : ""}
            </div>
          </div>

          <div className="bg-card border border-secondary rounded-xl p-5">
            <div className="text-3xl font-mono font-medium text-green tabular-nums">
              {data ? `+${data.student.vs_section}` : "—"}
            </div>
            <div className="text-xs font-medium text-primary mt-1">
              Against Your Section
            </div>
            <div className="h-1 bg-canvas border border-secondary rounded-full mt-3 overflow-hidden">
              <div className="h-full bg-green" style={{ width: "75%" }} />
            </div>
            <div className="text-xs font-mono text-slate-600 mt-2">
              {data
                ? `${data.student.section} averages ${data.section_avg_pct}%`
                : ""}
            </div>
          </div>

          <div className="bg-card border border-secondary rounded-xl p-5">
            <div className="text-3xl font-mono font-medium text-primary tabular-nums">
              {data ? `${data.cohort_avg_pct}%` : "71%"}
            </div>
            <div className="text-xs font-medium text-primary mt-1">Whole Cohort</div>
            <div className="h-1 bg-canvas border border-secondary rounded-full mt-3 overflow-hidden">
              <div className="h-full bg-secondary" style={{ width: "71%" }} />
            </div>
            <div className="text-xs font-mono text-slate-600 mt-2">
              Average across every section
            </div>
          </div>

          <div className="bg-card border border-secondary rounded-xl p-5">
            <div className="text-3xl font-mono font-medium text-primary tabular-nums">
              6
            </div>
            <div className="text-xs font-medium text-primary mt-1">Subjects</div>
            <div className="h-1 bg-canvas border border-secondary rounded-full mt-3 overflow-hidden">
              <div
                className="h-full bg-primary"
                style={{
                  width: `${data ? (data.student.passed_count / 6) * 100 : 100}%`,
                }}
              />
            </div>
            <div className="text-xs font-mono text-slate-600 mt-2">
              {data
                ? `${data.student.passed_count}/6 passed · IA1 published`
                : "Internal Assessment 1"}
            </div>
          </div>
        </div>

        {/* Subject by Subject Comparison Table + Bars */}
        <div className="bg-card border border-secondary rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-medium text-primary">
                Subject by Subject
              </h2>
              <p className="text-xs font-mono text-slate-600 mt-0.5">
                Your mark against {data?.student.section} and the whole cohort. Pass mark is 12 out of 30.
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-700">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-primary inline-block" />
                You
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-0.5 h-3.5 bg-slate-700 inline-block" />
                Section average
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-accent inline-block" />
                Below 12
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-secondary text-[11px] font-mono text-slate-500">
                  <th className="py-3 pr-4 font-medium">Subject</th>
                  <th className="py-3 px-4 font-medium min-w-[220px]">Score</th>
                  <th className="py-3 px-3 font-medium text-right">You</th>
                  <th className="py-3 px-3 font-medium text-right">Sec Avg</th>
                  <th className="py-3 px-3 font-medium text-right">Sec High</th>
                  <th className="py-3 px-3 font-medium text-right">All Avg</th>
                  <th className="py-3 pl-3 font-medium text-right">All High</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-secondary/60 text-sm">
                {(data?.subjects || []).map((s: any) => {
                  const pct = (s.score / 30) * 100;
                  const secPct = (s.sec_avg / 30) * 100;
                  return (
                    <tr key={s.subject}>
                      <td className="py-4 pr-4 font-medium text-primary">
                        {s.subject}
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className="relative flex-1 h-2.5 bg-canvas border border-secondary rounded-full overflow-hidden">
                            <AnimatedBar
                              percent={pct}
                              className={`h-full rounded-full ${
                                s.passed ? "bg-primary" : "bg-accent"
                              }`}
                            />
                            <div
                              className="absolute -top-1 -bottom-1 w-0.5 bg-slate-800"
                              style={{ left: `${secPct}%` }}
                              title={`Section Avg: ${s.sec_avg}`}
                            />
                          </div>
                          {!s.passed && (
                            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-accent/10 border border-accent/30 text-accent shrink-0">
                              Below 12 / Failed
                            </span>
                          )}
                        </div>
                      </td>
                      <td
                        className={`py-4 px-3 font-mono text-right font-semibold tabular-nums ${
                          s.passed ? "text-primary" : "text-accent"
                        }`}
                      >
                        {s.score}/30
                      </td>
                      <td className="py-4 px-3 font-mono text-right text-slate-600 tabular-nums">
                        {s.sec_avg}
                      </td>
                      <td className="py-4 px-3 font-mono text-right text-slate-600 tabular-nums">
                        {s.sec_high}
                      </td>
                      <td className="py-4 px-3 font-mono text-right text-slate-600 tabular-nums">
                        {s.all_avg}
                      </td>
                      <td className="py-4 pl-3 font-mono text-right text-slate-600 tabular-nums">
                        {s.all_high}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
