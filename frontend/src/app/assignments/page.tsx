"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/components/Providers";
import { apiFetch } from "@/lib/api";
import { CheckCircle2, Circle } from "lucide-react";

type FilterType = "all" | "pending" | "completed" | "overdue";

function getCountdownLabel(dueDateStr: string, completed: boolean): string {
  if (completed) return "Submitted";
  const today = new Date("2026-11-27T00:00:00");
  const due = new Date(dueDateStr + "T00:00:00");
  const diffDays = Math.round((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return `${Math.abs(diffDays)}d overdue`;
  if (diffDays === 0) return "Due today";
  return `${diffDays}d remaining`;
}

export default function AssignmentsPage() {
  const { student } = useAuth();
  const [items, setItems] = useState<any[]>([]);
  const [filter, setFilter] = useState<FilterType>("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    if (!student) return;
    apiFetch<{ assignments: any[] }>("/api/assignments", student.usn)
      .then((d) => setItems(d.assignments))
      .catch(() => {});
  }, [student]);

  const toggleCompletion = async (item: any) => {
    if (!student || updatingId) return;
    setUpdatingId(item.id);
    try {
      const res = await apiFetch<{ assignment: any }>(
        `/api/assignments/${item.id}`,
        student.usn,
        {
          method: "PATCH",
          body: JSON.stringify({ completed: !item.completed }),
        }
      );
      setItems((prev) =>
        prev.map((a) => (a.id === item.id ? res.assignment : a))
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered = items.filter((a) => {
    if (filter === "all") return true;
    return a.status === filter;
  });

  const counts = {
    all: items.length,
    pending: items.filter((a) => a.status === "pending").length,
    completed: items.filter((a) => a.status === "completed").length,
    overdue: items.filter((a) => a.status === "overdue").length,
  };

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Page heading */}
        <div>
          <h1 className="text-2xl font-bold text-primary">Assignments</h1>
          <p className="text-sm text-muted mt-0.5">
            {counts.pending} pending · {counts.overdue} overdue · {counts.completed} completed
          </p>
        </div>
        {/* Filter Bar */}
        <div className="flex flex-wrap gap-2">
          {(["all", "pending", "completed", "overdue"] as FilterType[]).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium border capitalize transition-colors ${
                filter === f
                  ? "bg-primary text-card border-primary"
                  : "bg-card text-primary border-secondary hover:bg-secondary/30"
              }`}
            >
              {f} ({counts[f]})
            </button>
          ))}
        </div>

        {/* Assignment List */}
        <div className="space-y-3">
          {filtered.map((a) => {
            const isDone = Boolean(a.completed);
            const isOverdue = a.status === "overdue";
            return (
              <div
                key={a.id}
                className="bg-card border border-secondary rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5">
                  <button
                    type="button"
                    disabled={updatingId === a.id}
                    onClick={() => toggleCompletion(a)}
                    className="mt-0.5 text-primary hover:text-accent transition-colors disabled:opacity-50"
                    aria-label={`Mark ${a.title} as ${isDone ? "pending" : "completed"}`}
                  >
                    {isDone ? (
                      <CheckCircle2 className="w-5 h-5 text-green" strokeWidth={1.5} />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-400" strokeWidth={1.5} />
                    )}
                  </button>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded border border-secondary bg-canvas text-primary">
                        {a.course_code} · {a.subject}
                      </span>
                      <span
                        className={`text-[11px] font-mono px-2 py-0.5 rounded border ${
                          isDone
                            ? "bg-green/10 border-green/30 text-green"
                            : isOverdue
                            ? "bg-accent/10 border-accent/30 text-accent"
                            : "bg-secondary/30 border-secondary text-primary"
                        }`}
                      >
                        {getCountdownLabel(a.due_date, isDone)}
                      </span>
                    </div>
                    <h3
                      className={`text-base font-medium ${
                        isDone ? "line-through text-slate-500" : "text-primary"
                      }`}
                    >
                      {a.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {a.description}
                    </p>
                  </div>
                </div>

                <div className="sm:text-right shrink-0 pl-8 sm:pl-0">
                  <div className="text-xs font-mono text-slate-500">Due date</div>
                  <div className="text-sm font-mono font-medium text-primary tabular-nums">
                    {a.due_date}
                  </div>
                </div>
              </div>
            );
          })}

          {filtered.length === 0 && (
            <div className="bg-card border border-secondary rounded-xl p-8 text-center text-sm text-slate-600">
              No assignments match this filter.
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
