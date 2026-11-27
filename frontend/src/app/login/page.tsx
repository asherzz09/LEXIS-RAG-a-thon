"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/Providers";
import { Lock, Mail, ArrowRight, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";
import { EASE_EDITORIAL } from "@/components/Motion";

export default function LoginPage() {
  const { student, loginWithCredentials } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (student) {
      router.replace("/");
    }
  }, [student, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await loginWithCredentials(email, password);
      router.push("/");
    } catch (err: any) {
      setError(err.message || "Invalid email or USN password");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col justify-center px-6 py-12 overflow-hidden bg-[#0D1B35]">
      {/* Muted Looping BST Background Video */}
      <video
        autoPlay
        muted
        loop
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
      >
        <source src="/videos/bst-bg.mp4" type="video/mp4" />
      </video>

      {/* Deep Midnight Navy Solid Overlay for Contrast */}
      <div className="absolute inset-0 bg-[#0D1B35]/80 backdrop-blur-[2px]" />

      <div className="relative z-10 max-w-5xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Editorial Brand Column */}
        <motion.div
          initial={{ opacity: 0, x: -18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: EASE_EDITORIAL }}
          className="lg:col-span-6 space-y-6 text-white"
        >
          <div className="flex items-center gap-4">
            <img
              src="/images/bst-logo.png"
              alt="BST Shield Logo"
              className="w-16 h-16 object-contain drop-shadow-lg"
            />
            <div>
              <p className="text-xs font-mono text-[#AEBFD1]">
                Bengaluru · S-VYASA Regulation 2026
              </p>
              <h1 className="font-display text-3xl lg:text-4xl font-semibold text-white leading-tight">
                Bosscoder School of Technology
              </h1>
            </div>
          </div>

          <p className="text-lg font-display text-[#F6F9FC]">
            The Intelligent University Experience —{" "}
            <span className="text-[#AEBFD1] font-medium">Learn today, lead tomorrow</span>
          </p>

          <p className="text-sm text-[#AEBFD1] leading-relaxed max-w-md">
            Centralized academic portal for Semester 1 attendance, IA-1 results,
            IA-2 exam schedule &amp; syllabus, assignments, section timetables,
            and Lexis AI assistance.
          </p>

          <div className="bg-[#0D1B35]/70 border border-[#AEBFD1]/30 backdrop-blur-md rounded-xl2 p-5 flex items-start gap-3.5 max-w-md">
            <div className="w-9 h-9 rounded-xl bg-[#273E5F] text-[#F6F9FC] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4.5 h-4.5" strokeWidth={1.75} />
            </div>
            <div>
              <div className="text-xs font-semibold text-white">
                Private Student-Scoped Access
              </div>
              <p className="text-xs text-[#AEBFD1] mt-1 leading-relaxed">
                Sign in with your registered student email and 10-digit USN. Your
                attendance, marks, and timetable are visible only to you.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Right Login Card */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: EASE_EDITORIAL }}
          className="lg:col-span-6"
        >
          <div className="bg-[#F6F9FC]/95 backdrop-blur-md border border-[#AEBFD1]/60 shadow-2xl rounded-2xl p-8 space-y-6">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#0D1B35]">
                Student Portal Sign In
              </h2>
              <p className="text-xs text-[#273E5F] mt-1">
                Sign in with your registered Student Email &amp; 10-digit USN
              </p>
            </div>

            {error && (
              <div className="px-4 py-3 rounded-lg border border-red-300 bg-red-50 text-xs text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#0D1B35] mb-1.5">
                  Student Email
                </label>
                <div className="relative">
                  <Mail
                    className="w-4 h-4 text-[#273E5F] absolute left-3.5 top-3"
                    strokeWidth={1.5}
                  />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@gmail.com"
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#AEBFD1] rounded-xl text-[#0D1B35] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#273E5F]/30"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#0D1B35] mb-1.5">
                  Password (10-digit USN)
                </label>
                <div className="relative">
                  <Lock
                    className="w-4 h-4 text-[#273E5F] absolute left-3.5 top-3"
                    strokeWidth={1.5}
                  />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your 10-digit USN"
                    className="w-full pl-10 pr-4 py-2.5 text-sm font-mono bg-white border border-[#AEBFD1] rounded-xl text-[#0D1B35] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#273E5F]/30"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 px-4 rounded-xl bg-[#0D1B35] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#273E5F] disabled:opacity-50 transition-colors shadow-sm"
              >
                {submitting ? "Signing in..." : "Sign in with Email & USN"}
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </form>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
