import fs from "node:fs";
import path from "node:path";
import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { prisma } from "@/lib/prisma";
import { issueRefreshToken } from "@/lib/token-store";
import { hashPassword, verifyPassword } from "@/lib/password-reset";

interface LocalUser {
  id: string;
  name: string;
  username?: string;
  email?: string;
  phone: string;
  role: string;
  passwordHash?: string;
}

// Local dev fallback store when Neon port 5432 is unreachable
const LOCAL_USERS_FILE = path.join(process.cwd(), ".roomsure-local-users.json");

function loadLocalUsers(): Map<string, LocalUser> {
  try {
    if (!fs.existsSync(LOCAL_USERS_FILE)) return new Map();
    const raw = fs.readFileSync(LOCAL_USERS_FILE, "utf8");
    const parsed = JSON.parse(raw) as Record<string, LocalUser>;
    return new Map(Object.entries(parsed));
  } catch {
    return new Map();
  }
}

function saveLocalUsers(users: Map<string, LocalUser>): void {
  try {
    const obj = Object.fromEntries(users.entries());
    fs.writeFileSync(LOCAL_USERS_FILE, JSON.stringify(obj, null, 2), "utf8");
  } catch {
    // Ignore write errors in read-only environments
  }
}

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
    updateAge: 24 * 60 * 60, // Refresh JWT every 24 hours
  },
  pages: { signIn: "/login" },
  providers: [
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [
          GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            profile(profile) {
              return {
                id: profile.sub,
                name: profile.name,
                email: profile.email,
                role: "SEEKER", // OAuth 2.0 is restricted to Stay Seekers
              };
            },
          }),
        ]
      : []),
    CredentialsProvider({
      name: "Phone",
      credentials: {
        phone: { label: "Phone Number", type: "text" },
        username: { label: "Username", type: "text" },
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        name: { label: "Name", type: "text" },
        role: { label: "Role", type: "text" },
        mode: { label: "Mode", type: "text" },
      },
      async authorize(credentials) {
        const identifier = (credentials?.username || credentials?.email || credentials?.phone || "").trim();
        if (!identifier) return null;

        const phone = (credentials?.phone || identifier).trim();
        const username = credentials?.username?.trim().toLowerCase();
        const email = credentials?.email?.trim().toLowerCase();
        const mode = credentials?.mode === "signup" ? "signup" : "signin";
        const allowedRole =
          credentials?.role === "OWNER" || credentials?.role === "WARDEN"
            ? credentials.role
            : "SEEKER";

        try {
          const existing = await prisma.user.findUnique({ where: { phone } });

          if (mode === "signup") {
            if (existing) return null;
            const created = await prisma.user.create({
              data: {
                phone,
                name: credentials?.name?.trim() || "Roomsure User",
                role: allowedRole,
              },
            });
            return { id: created.id, name: created.name, email: created.email, role: created.role };
          }

          if (!existing) return null;
          return { id: existing.id, name: existing.name, email: existing.email, role: existing.role };
        } catch {
          // Local dev fallback when Neon port 5432 is unreachable
          const localUsers = loadLocalUsers();
          const key = username || email || phone;
          const existingLocal =
            localUsers.get(key) ??
            Array.from(localUsers.values()).find(
              (u) =>
                (username && u.username === username) ||
                (email && u.email === email) ||
                u.phone === phone
            );
          const password = credentials?.password ?? "";

          if (mode === "signup") {
            if (existingLocal) return null;
            if (password.length < 6) return null;
            const newUser: LocalUser = {
              id: `local-${key}`,
              name: credentials?.name?.trim() || username || "Roomsure User",
              username,
              email,
              phone,
              role: allowedRole,
              passwordHash: hashPassword(password),
            };
            localUsers.set(key, newUser);
            saveLocalUsers(localUsers);
            return {
              id: newUser.id,
              name: newUser.name,
              email: newUser.email ?? null,
              role: newUser.role,
            };
          }

          if (!existingLocal) return null;
          if (existingLocal.passwordHash && !verifyPassword(password, existingLocal.passwordHash)) {
            return null;
          }
          return {
            id: existingLocal.id,
            name: existingLocal.name,
            email: existingLocal.email ?? null,
            role: existingLocal.role,
          };
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role?: string }).role ?? "SEEKER";
        token.refreshToken = issueRefreshToken(user.id, token.role as string);
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as { id?: string; role?: string }).id = token.id as string;
        (session.user as { id?: string; role?: string }).role = token.role as string;
      }
      return session;
    },
  },
};
