import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { getDatabase } from "@/lib/database";

const GLOBAL_LIMIT = 30;
const IP_LIMIT = 5;

// Only enable forwarded IPs behind an ingress that overwrites the header.
export function loginIpKey(headers?: Record<string, unknown>): string | null {
  const secret = process.env.NEXTAUTH_SECRET;
  const forwarded = headers?.["x-forwarded-for"];
  if (process.env.TRUST_PROXY_HEADERS !== "true" || !secret ||
      typeof forwarded !== "string") {
    return null;
  }
  const address = forwarded.split(",")[0].trim();
  if (!isIP(address)) return null;
  return "ip:" + createHmac("sha256", secret).update(address).digest("hex");
}

export async function allowAdminLogin(headers?: Record<string, unknown>) {
  const db = getDatabase();
  const ipKey = loginIpKey(headers);
  const allowed = await db.$transaction(async (transaction) => {
    async function increment(key: string) {
      const rows = await transaction.$queryRaw<{ attempts: number }[]>`
        INSERT INTO admin_login_rate_limits AS limits (key, attempts, reset_at)
        VALUES (${key}, 1, NOW() + INTERVAL '15 minutes')
        ON CONFLICT (key) DO UPDATE SET
          attempts = CASE WHEN limits.reset_at <= NOW()
            THEN 1 ELSE limits.attempts + 1 END,
          reset_at = CASE WHEN limits.reset_at <= NOW()
            THEN NOW() + INTERVAL '15 minutes' ELSE limits.reset_at END
        RETURNING attempts
      `;
      return rows[0].attempts;
    }
    if (await increment("global") > GLOBAL_LIMIT) return false;
    return !ipKey || await increment(ipKey) <= IP_LIMIT;
  }, { maxWait: 10_000 });

  // Remove old hashed buckets occasionally. Cleanup failure does not bypass limits.
  if (Math.random() < 0.01) {
    await db.adminLoginRateLimit.deleteMany({
      where: { resetAt: { lt: new Date(Date.now() - 86_400_000) } },
    }).catch(() => undefined);
  }
  return allowed;
}
