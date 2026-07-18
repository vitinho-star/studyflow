import type { NextAuthConfig } from "next-auth";

// Configuração "leve", sem acesso ao banco de dados - usada apenas
// pelo middleware (que roda no Edge Runtime, com limite de tamanho).
// A lógica real de login (com Prisma) continua no auth.ts.
export default {
  providers: [], // providers reais ficam só no auth.ts principal
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;