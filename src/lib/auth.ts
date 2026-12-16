import { createHash, timingSafeEqual } from "node:crypto";
import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

function matchesAdminPasscode(candidate: string, passcode: string) {
  const candidateHash = createHash("sha256").update(candidate).digest();
  const passcodeHash = createHash("sha256").update(passcode).digest();
  return timingSafeEqual(candidateHash, passcodeHash);
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Admin passcode",
      credentials: {
        passcode: { label: "Passcode", type: "password" },
      },
      async authorize(credentials) {
        const configuredPasscode = process.env.ADMIN_PASSCODE;
        const candidate = credentials?.passcode;
        if (
          !configuredPasscode ||
          typeof candidate !== "string" ||
          !matchesAdminPasscode(candidate, configuredPasscode)
        ) {
          return null;
        }

        return { id: "admin", name: "Admin" };
      },
    }),
  ],
  session: { strategy: "jwt", maxAge: 8 * 60 * 60 },
  pages: { signIn: "/admin/login" },
};
