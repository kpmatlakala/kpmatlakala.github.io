import type { NextApiRequest, NextApiResponse } from "next";
import { encode } from "next-auth/jwt";
import { verifyAdminPasscode } from "@/lib/admin-credentials";
import { getPortalOrigins, isOriginHost, secureAdminCookies } from "@/lib/portal-origins";

export const config = { api: { bodyParser: { sizeLimit: "2kb" } } };

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { admin, auth } = getPortalOrigins();
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Referrer-Policy", "no-referrer");
  if (!isOriginHost(req.headers.host, admin) || req.headers.origin !== auth) {
    return res.status(403).end();
  }
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).end();
  }
  if (!req.headers["content-type"]?.startsWith("application/x-www-form-urlencoded")) {
    return res.status(415).end();
  }
  const result = await verifyAdminPasscode(req.body?.passcode, req.headers);
  if (result !== "allowed") {
    return res.redirect(303, new URL("/login?error=" + result, auth).href);
  }
  const secret = process.env.NEXTAUTH_SECRET;
  if (!secret) return res.status(503).end();
  const token = await encode({
    token: { sub: "admin", name: "Admin" },
    secret,
    maxAge: 8 * 60 * 60,
  });
  const secure = secureAdminCookies();
  const name = (secure ? "__Secure-" : "") + "next-auth.session-token";
  res.setHeader("Set-Cookie", name + "=" + token +
    "; Path=/; HttpOnly; SameSite=Lax; Max-Age=28800" + (secure ? "; Secure" : ""));
  return res.redirect(303, admin + "/");
}
