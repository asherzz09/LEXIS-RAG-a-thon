"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { SessionProvider, useSession, signOut as nextAuthSignOut } from "next-auth/react";
import { apiFetch, StudentProfile } from "@/lib/api";

interface AuthContextValue {
  student: StudentProfile | null;
  loading: boolean;
  loginWithCredentials: (email: string, password: string) => Promise<void>;
  logout: () => void;
  theme: "light" | "dark";
  toggleTheme: () => void;
}

const AuthContext = createContext<AuthContextValue>({
  student: null,
  loading: true,
  loginWithCredentials: async () => {},
  logout: () => {},
  theme: "light",
  toggleTheme: () => {},
});

const STORAGE_KEY = "bst_student_usn";
const THEME_KEY = "bst_theme";

function AuthStateProvider({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const savedTheme = localStorage.getItem(THEME_KEY) as "light" | "dark" | null;
    if (savedTheme === "dark") {
      setTheme("dark");
      document.documentElement.classList.add("dark");
    }
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === "light" ? "dark" : "light";
      if (typeof window !== "undefined") {
        localStorage.setItem(THEME_KEY, next);
        document.documentElement.classList.toggle("dark", next === "dark");
      }
      return next;
    });
  };

  useEffect(() => {
    let active = true;
    async function hydrate() {
      // Clear any legacy persistent localStorage login so new visits always start at /login
      if (typeof window !== "undefined") {
        localStorage.removeItem(STORAGE_KEY);
      }
      const sessionUsn = (session?.user as any)?.usn as string | undefined;
      const storedUsn =
        typeof window !== "undefined" ? sessionStorage.getItem(STORAGE_KEY) : null;
      const usn = sessionUsn || storedUsn;

      if (!usn) {
        if (status !== "loading" && active) {
          setStudent(null);
          setLoading(false);
        }
        return;
      }

      try {
        const res = await apiFetch<{ student: StudentProfile }>("/api/auth/me", usn);
        if (active) {
          setStudent(res.student);
          sessionStorage.setItem(STORAGE_KEY, res.student.usn);
        }
      } catch {
        if (active) {
          sessionStorage.removeItem(STORAGE_KEY);
          setStudent(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    hydrate();
    return () => {
      active = false;
    };
  }, [session, status]);

  const loginWithCredentials = async (email: string, password: string) => {
    const res = await apiFetch<{ student: StudentProfile }>("/api/auth/login", undefined, {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    sessionStorage.setItem(STORAGE_KEY, res.student.usn);
    setStudent(res.student);
  };

  const logout = () => {
    sessionStorage.removeItem(STORAGE_KEY);
    setStudent(null);
    if (session) {
      nextAuthSignOut({ callbackUrl: "/login" });
    }
  };

  return (
    <AuthContext.Provider value={{ student, loading, loginWithCredentials, logout, theme, toggleTheme }}>
      {children}
    </AuthContext.Provider>
  );
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <AuthStateProvider>{children}</AuthStateProvider>
    </SessionProvider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
