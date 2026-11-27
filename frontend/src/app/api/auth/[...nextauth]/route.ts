import NextAuth, { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const providers: NextAuthOptions["providers"] = [
  CredentialsProvider({
    name: "BST Student Login",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "USN", type: "password" },
    },
    async authorize(credentials) {
      if (!credentials?.email || !credentials?.password) return null;
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: credentials.email,
          password: credentials.password,
        }),
      });
      if (!res.ok) return null;
      const data = await res.json();
      const s = data.student;
      return {
        id: s.usn,
        email: s.email,
        name: s.name,
        usn: s.usn,
        section: s.section,
      } as any;
    },
  }),
];

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.unshift(
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    })
  );
}

const authOptions: NextAuthOptions = {
  providers,
  secret: process.env.NEXTAUTH_SECRET || "bst-campus-copilot-nextauth-secret",
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google" && user.email) {
        try {
          const res = await fetch(`${API_BASE}/api/auth/google-verify`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: user.email }),
          });
          if (!res.ok) return "/login?error=UnregisteredGmail";
          const data = await res.json();
          (user as any).usn = data.student.usn;
          (user as any).section = data.student.section;
          return true;
        } catch {
          return "/login?error=BackendUnavailable";
        }
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.usn = (user as any).usn;
        token.section = (user as any).section;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).usn = token.usn;
        (session.user as any).section = token.section;
      }
      return session;
    },
  },
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
