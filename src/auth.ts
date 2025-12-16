import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { z } from 'zod';
import { getUserByEmail, verifyPassword } from './lib/users';

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: 'jwt' },
  providers: [
    Credentials({
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      authorize: async (credentials) => {
        const parsed = credentialsSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const user = getUserByEmail(parsed.data.email);
        if (!user) return null;

        const ok = await verifyPassword(user, parsed.data.password);
        if (!ok) return null;

        return {
          id: String(user.id),
          email: user.email,
          name: user.name ?? undefined,
          role: user.role,
        } as any;
      },
    }),
  ],
  callbacks: {
    jwt: async ({ token, user }) => {
      if (user) (token as any).role = (user as any).role;
      return token;
    },
    session: async ({ session, token }) => {
      (session as any).role = (token as any).role;
      (session as any).user.id = token.sub;
      return session;
    },
  },
  pages: {
    signIn: '/account/login',
  },
});
