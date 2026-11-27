"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/components/Providers";
import { apiFetch } from "@/lib/api";
import { Star, Clock } from "lucide-react";

export default function FacultyPage() {
  const { student } = useAuth();
  const [data, setData] = useState<{ leadership: any[]; faculty: any[] }>({
    leadership: [],
    faculty: [],
  });

  useEffect(() => {
    if (!student) return;
    apiFetch<{ leadership: any[]; faculty: any[] }>("/api/faculty", student.usn)
      .then(setData)
      .catch(() => {});
  }, [student]);

  return (
    <AppShell>
      <div className="space-y-10">
        {/* Page heading */}
        <div>
          <h1 className="text-2xl font-bold text-primary">Faculty Directory</h1>
          <p className="text-sm text-muted mt-0.5">Bosscoder School of Technology, Bengaluru · Semester 1</p>
        </div>
        {/* Campus Leadership Hero Cards */}
        <section className="space-y-4">
          <div>
            <h2 className="font-display text-2xl font-medium text-primary">
              Campus Leadership
            </h2>
            <p className="text-xs text-slate-600">
              Academic governance and mentorship leadership at BST Bengaluru
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {data.leadership.map((leader) => (
              <div
                key={leader.name}
                className="bg-card border border-secondary rounded-xl p-6 flex flex-col sm:flex-row gap-5 items-start"
              >
                <img
                  src={leader.photo}
                  alt={leader.name}
                  className="w-28 h-28 rounded-xl object-cover border border-secondary shrink-0 bg-primary"
                />
                <div className="space-y-2">
                  <div>
                    <div className="text-xs font-mono text-accent">
                      {leader.credentials}
                    </div>
                    <h3 className="font-display text-xl font-medium text-primary mt-0.5">
                      {leader.name}
                    </h3>
                    <div className="text-sm font-medium text-slate-700">
                      {leader.role}
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {leader.bio}
                  </p>
                  <div className="text-xs font-mono px-2.5 py-1 rounded bg-canvas border border-secondary text-primary inline-block">
                    {leader.teaches}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Semester 1 Faculty Cards */}
        <section className="space-y-4">
          <div>
            <h2 className="font-display text-2xl font-medium text-primary">
              Semester 1 Faculty
            </h2>
            <p className="text-xs text-slate-600">
              Course instructors, office hours, and core syllabus areas
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {data.faculty.map((fac) => (
              <div
                key={`${fac.name}-${fac.codes}`}
                className="bg-card border border-secondary rounded-xl p-6 space-y-4"
              >
                <div className="flex items-start gap-4">
                  {fac.photo ? (
                    <img
                      src={fac.photo}
                      alt={fac.name}
                      className="w-20 h-20 rounded-xl object-cover border border-secondary shrink-0 bg-primary"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-xl bg-primary text-card font-display text-2xl flex items-center justify-center border border-secondary shrink-0">
                      {fac.initials || "NS"}
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-mono text-accent">
                        {fac.codes}
                      </span>
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-green/10 border border-green/30 text-green">
                        {fac.status}
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-medium text-primary mt-0.5">
                      {fac.name}
                    </h3>
                    <div className="text-sm text-slate-700">{fac.role}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{fac.bio}</div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-slate-600 py-2 border-y border-secondary/60">
                  <span className="inline-flex items-center gap-1.5">
                    <Star className="w-3.5 h-3.5 text-accent" strokeWidth={1.5} />
                    {fac.rating} / 5
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-primary" strokeWidth={1.5} />
                    {fac.hours}
                  </span>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed">
                  {fac.about}
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {fac.topics.map((t: string) => (
                    <span
                      key={t}
                      className="text-[11px] px-2.5 py-1 rounded bg-canvas border border-secondary text-primary"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
