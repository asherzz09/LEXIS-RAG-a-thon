export const API_BASE =
  typeof window !== "undefined"
    ? (process.env.NEXT_PUBLIC_API_URL || "")
    : (process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000");

export interface StudentProfile {
  usn: string;
  name: string;
  email: string;
  section: "Section A" | "Section B";
  classroom: string;
  ia1_overall_pct: number;
  ia1_total: number;
  ia1_max: number;
  vs_section: number;
  passed_count: number;
}

export async function apiFetch<T>(
  path: string,
  usn?: string,
  options: RequestInit = {}
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (usn) {
    headers["X-Student-USN"] = usn;
  }
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });
  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      detail = body.detail || detail;
    } catch {}
    throw new Error(detail);
  }
  return res.json();
}
