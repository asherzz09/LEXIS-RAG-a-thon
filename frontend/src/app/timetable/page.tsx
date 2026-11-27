"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/components/Providers";
import { apiFetch } from "@/lib/api";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

export default function TimetablePage() {
  const { student } = useAuth();
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    if (!student) return;
    apiFetch("/api/timetable", student.usn).then(setData).catch(() => {});
  }, [student]);

  return (
    <AppShell>
      <div className="space-y-5">
        {/* Page heading */}
        <div>
          <h1 className="text-2xl font-bold text-primary">Weekly Timetable</h1>
          <p className="text-sm text-muted mt-0.5">
            {data ? `${data.section} · ${data.classroom} · Mon – Fri` : "Loading…"}
          </p>
        </div>
      <div className="bg-card border border-secondary rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="bg-primary text-card text-xs font-mono">
                <th className="py-3.5 px-4 font-medium w-28">Day</th>
                <th className="py-3.5 px-4 font-medium">
                  Class 1 · {data?.slot_times?.[1] || "9:00 – 10:50"}
                </th>
                <th className="py-3.5 px-4 font-medium">
                  Class 2 · {data?.slot_times?.[2] || "11:00 – 1:00"}
                </th>
                <th className="py-3.5 px-3 font-medium text-center w-24">
                  1:00 – 2:00
                </th>
                <th className="py-3.5 px-4 font-medium">
                  Class 3 · {data?.slot_times?.[3] || "2:00 – 3:20"}
                </th>
                <th className="py-3.5 px-4 font-medium">
                  Class 4 · {data?.slot_times?.[4] || "3:30 – 5:00"}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary">
              {DAYS.map((day) => {
                const slots = data?.days?.[day] || {};
                return (
                  <tr key={day} className="align-top">
                    <td className="py-4 px-4 font-display text-base font-medium text-primary bg-canvas/60 border-r border-secondary">
                      {day}
                    </td>
                    {[1, 2].map((slotNum) => {
                      const info = slots[slotNum];
                      return (
                        <td key={slotNum} className="py-3.5 px-4 border-r border-secondary/60">
                          {info && (
                            <div className="space-y-1">
                              <span className="inline-block text-[11px] font-mono px-2 py-0.5 rounded border border-secondary bg-canvas text-accent">
                                {info.code}
                              </span>
                              <div className="text-sm font-medium text-primary leading-snug">
                                {info.title}
                              </div>
                              <div className="text-xs text-slate-600">
                                {info.type} · {info.instructor}
                              </div>
                            </div>
                          )}
                        </td>
                      );
                    })}
                    <td className="py-4 px-3 text-center text-xs font-mono text-slate-500 bg-canvas/40 border-r border-secondary/60">
                      Lunch
                    </td>
                    {[3, 4].map((slotNum) => {
                      const info = slots[slotNum];
                      return (
                        <td key={slotNum} className="py-3.5 px-4 border-r border-secondary/60 last:border-r-0">
                          {info && (
                            <div className="space-y-1">
                              <span className="inline-block text-[11px] font-mono px-2 py-0.5 rounded border border-secondary bg-canvas text-accent">
                                {info.code}
                              </span>
                              <div className="text-sm font-medium text-primary leading-snug">
                                {info.title}
                              </div>
                              <div className="text-xs text-slate-600">
                                {info.type} · {info.instructor}
                              </div>
                            </div>
                          )}
                        </td>
                      );
                    })}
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
