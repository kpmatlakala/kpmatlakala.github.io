import { createHash, timingSafeEqual } from "node:crypto";
import { allowAdminLogin } from "@/lib/admin-login-limits";

export async function verifyAdminPasscode(candidate: unknown, headers?: Record<string, unknown>) {
  const passcode = process.env.ADMIN_PASSCODE;
  if (!passcode || !process.env.NEXTAUTH_SECRET || typeof candidate !== "string") {
    return "invalid";
  }
  try {
    if (!await allowAdminLogin(headers)) return "limited";
  } catch {
    console.error("Admin login rate limiter unavailable");
    return "unavailable";
  }
  const hash = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(hash(candidate), hash(passcode)) ? "allowed" : "invalid";
}
