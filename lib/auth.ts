import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "demo-client-id",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "demo-client-secret",
    }),
    Credentials({
      name: "Demo Account",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        // Demo auth — any email/password works for demo
        if (credentials?.email && credentials?.password) {
          return {
            id: "demo-user-1",
            name: "Alexander Pemberton",
            email: credentials.email as string,
            image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&q=80",
          };
        }
        return null;
      },
    }),
  ],
  session: { strategy: "jwt" },
  pages: {
    signIn: "/auth/signin",
  },
  callbacks: {
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.sub ?? "demo-user";
      }
      return session;
    },
  },
});
