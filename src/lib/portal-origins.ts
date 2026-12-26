function readOrigin(value: string): string {
  const url = new URL(value);
  const local = url.hostname === "localhost" ||
    url.hostname.endsWith(".localhost") || url.hostname === "127.0.0.1";
  if (url.username || url.password ||
      (url.protocol !== "https:" && !(local && url.protocol === "http:"))) {
    throw new Error("Portal origins require HTTPS outside localhost");
  }
  return url.origin;
}

export function getPortalOrigins() {
  const admin = readOrigin(process.env.NEXTAUTH_URL ??
    (process.env.NODE_ENV === "production"
      ? "https://admin.kpmatlakala.co.za"
      : "http://admin.localhost:3000"));
  const authUrl = new URL(admin);
  const publicUrl = new URL(admin);
  if (authUrl.hostname.startsWith("admin.")) {
    authUrl.hostname = "auth." + authUrl.hostname.slice(6);
    publicUrl.hostname = publicUrl.hostname.slice(6);
  }
  const auth = readOrigin(process.env.PORTFOLIO_AUTH_ORIGIN ?? authUrl.origin);
  const publicSite = readOrigin(process.env.PORTFOLIO_PUBLIC_ORIGIN ?? publicUrl.origin);
  return { admin, auth, publicSite };
}

export function isOriginHost(host: string | undefined, origin: string) {
  return host?.toLowerCase() === new URL(origin).host.toLowerCase();
}

export function secureAdminCookies() {
  return getPortalOrigins().admin.startsWith("https:");
}
