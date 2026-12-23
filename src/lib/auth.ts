import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { verifyAdminPasscode } from "@/lib/admin-credentials";
import { secureAdminCookies } from "@/lib/portal-origins";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Admin passcode",
      credentials: { passcode: { label: "Passcode", type: "password" } },
      async authorize(credentials, request) {
        const result = await verifyAdminPasscode(credentials?.passcode, request.headers);
        return result === "allowed" ? { id: "admin", name: "Admin" } : null;
      },
    }),
  ],
  useSecureCookies: secureAdminCookies(),
  session: { strategy: "jwt", maxAge: 8 * 60 * 60 },
  pages: { signIn: "/login" },
};
