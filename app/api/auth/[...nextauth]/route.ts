import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";

const ADMIN_EMAILS = (process.env.ADMIN_EMAILS ?? "admin@artyx.com").split(",").map(e => e.trim());

const handler = NextAuth({
  providers: [
    Credentials({
      name: "Demo Account",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (credentials?.email && credentials?.password) {
          const email = credentials.email as string;
          return {
            id: `demo-${email}`,
            name: email === "admin@artyx.com" ? "Admin" : "Alexander Pemberton",
            email,
            image: null,
          };
        }
        return null;
      },
    }),
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
    }),
  ],
  session: { strategy: "jwt" },
  pages: { signIn: "/auth/signin" },
  secret: process.env.NEXTAUTH_SECRET ?? "artyx-secret-2024",
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.isAdmin = ADMIN_EMAILS.includes(user.email ?? "");
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.sub ?? "demo-user";
        (session.user as any).isAdmin = token.isAdmin ?? false;
      }
      return session;
    },
  },
});

export { handler as GET, handler as POST };
