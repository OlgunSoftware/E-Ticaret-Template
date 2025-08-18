import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

const isProd = process.env.NODE_ENV === 'production' && (
  (process.env.NEXTAUTH_URL || '').startsWith('https://') || process.env.VERCEL === '1'
);

export const authOptions = {
  trustHost: true,
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        const user = await prisma.app_user.findUnique({ where: { email: credentials.email } });
        if (!user || !user.password_hash) return null;
        const valid = await bcrypt.compare(credentials.password, user.password_hash);
        if (!valid) return null;
        return {
          id: String(user.id),
          first_name: user.first_name,
          last_name: user.last_name,
          email: user.email,
          role: user.role,
        };
      },
    }),
  ],
  // Session configuration: maxAge in seconds (here 60 minutes)
  session: { strategy: "jwt", maxAge: 60 * 60 },
  // Ensure JWT can be decrypted consistently across routes/server contexts
  secret: process.env.NEXTAUTH_SECRET || (process.env.NODE_ENV !== 'production' ? 'insecure-dev-secret-change-me' : undefined),
  callbacks: {
    async jwt({ token, user }: { token: any; user?: any }) {
      // On login: carry role and base fields
      if (user) {
        try {
          const dbUser = await prisma.app_user.findUnique({ where: { id: Number(user.id) } });
          (token as any).user = {
            id: String(dbUser?.id ?? user.id),
            first_name: dbUser?.first_name ?? user.first_name,
            last_name: dbUser?.last_name ?? user.last_name,
            email: dbUser?.email ?? user.email,
            role: dbUser?.role ?? user.role ?? 'customer',
          };
        } catch {
          (token as any).user = { ...user, role: (user as any).role ?? 'customer' };
        }
        return token;
      }
      // On subsequent calls: hydrate role if missing
      if (!(token as any).user?.role && token?.sub) {
        try {
          const dbUser = await prisma.app_user.findUnique({ where: { id: Number(token.sub) } });
          if (dbUser) {
            (token as any).user = {
              id: String(dbUser.id),
              first_name: dbUser.first_name,
              last_name: dbUser.last_name,
              email: dbUser.email,
              role: dbUser.role,
            };
          }
        } catch {}
      }
      return token;
    },
    async session({ session, token }: { session: any; token: any }) {
      if ((token as any).user) (session as any).user = (token as any).user;
      return session;
    },
  },
  pages: {
    signIn: "/account",
  },
  // Use secure cookie names/flags only in production over HTTPS; fall back to defaults in dev/local
  cookies: isProd
    ? {
        sessionToken: {
          name: `__Secure-next-auth.session-token`,
          options: {
            httpOnly: true,
            sameSite: 'lax',
            path: '/',
            secure: true,
          },
        },
        callbackUrl: {
          name: `__Secure-next-auth.callback-url`,
          options: {
            sameSite: 'lax',
            path: '/',
            secure: true,
          },
        },
        csrfToken: {
          name: `__Host-next-auth.csrf-token`,
          options: {
            httpOnly: false,
            sameSite: 'lax',
            path: '/',
            secure: true,
          },
        },
      }
    : {
        // Dev/local: allow non-secure cookies so localhost over http works
        sessionToken: {
          name: `next-auth.session-token`,
          options: {
            httpOnly: true,
            sameSite: 'lax',
            path: '/',
            secure: false,
          },
        },
        callbackUrl: {
          name: `next-auth.callback-url`,
          options: {
            sameSite: 'lax',
            path: '/',
            secure: false,
          },
        },
        csrfToken: {
          name: `next-auth.csrf-token`,
          options: {
            httpOnly: false,
            sameSite: 'lax',
            path: '/',
            secure: false,
          },
        },
      },
};

const handler = NextAuth(authOptions as any);
export { handler as GET, handler as POST };

// Ensure Node.js runtime (NextAuth v4 is not Edge-compatible) and no static rendering
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const revalidate = 0;
