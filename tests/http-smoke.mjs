import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomBytes, randomUUID } from "node:crypto";
import { request as httpRequest } from "node:http";
import { setTimeout as delay } from "node:timers/promises";

const dbUrl = new URL(process.env.DATABASE_URL ?? "postgresql://invalid");
assert.equal(process.env.RUN_DATABASE_TESTS, "1");
assert.ok(["localhost", "127.0.0.1"].includes(dbUrl.hostname));
assert.equal(dbUrl.pathname, "/portfolio_test");

const base = "http://127.0.0.1:3197";
const passcode = randomBytes(24).toString("hex");
const server = spawn(process.execPath, [
  "node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "3197",
], {
  env: {
    ...process.env,
    NEXTAUTH_URL: base,
    PORTFOLIO_AUTH_ORIGIN: "http://auth.localhost:3197",
    PORTFOLIO_PUBLIC_ORIGIN: "http://localhost:3197",
    NEXTAUTH_SECRET: randomBytes(32).toString("hex"),
    ADMIN_PASSCODE: passcode,
    TRUST_PROXY_HEADERS: "false",
    NEXT_TELEMETRY_DISABLED: "1",
  },
  stdio: "ignore",
});

function requestWithHost(path, host) {
  return new Promise((resolve, reject) => {
    const req = httpRequest(base + path, { headers: { host } }, (res) => {
      let body = "";
      res.setEncoding("utf8");
      res.on("data", (chunk) => { body += chunk; });
      res.on("end", () => resolve({ status: res.statusCode, headers: res.headers, body }));
    });
    req.on("error", reject);
    req.end();
  });
}

const cookies = new Map();
async function request(path, options = {}) {
  const headers = new Headers(options.headers);
  if (cookies.size) {
    headers.set("cookie", [...cookies].map(([key, value]) => `${key}=${value}`).join("; "));
  }
  const response = await fetch(base + path, { ...options, headers, redirect: "manual" });
  for (const cookie of response.headers.getSetCookie()) {
    const [pair] = cookie.split(";");
    const split = pair.indexOf("=");
    if (split > 0) cookies.set(pair.slice(0, split), pair.slice(split + 1));
  }
  return response;
}

try {
  let ready = false;
  for (let attempt = 0; attempt < 100; attempt++) {
    if (server.exitCode !== null) throw new Error("Next.js exited before startup");
    try {
      if ((await fetch(base + "/api/auth/csrf")).ok) {
        ready = true;
        break;
      }
    } catch {}
    await delay(200);
  }
  assert.ok(ready, "Next.js did not start");
  const authOrigin = "http://auth.localhost:3197";
  const adminRedirect = await fetch(base + "/", { redirect: "manual" });
  assert.equal(adminRedirect.headers.get("location"), authOrigin + "/login");
  const loginPage = await requestWithHost("/login", "auth.localhost:3197");
  assert.equal(loginPage.status, 200);
  assert.ok(loginPage.body.includes(base + "/api/admin-auth/login"));
  const legacy = await requestWithHost("/admin/login", "localhost:3197");
  assert.equal(legacy.headers.location, "http://localhost:3197/");
  const login = (origin) => fetch(base + "/api/admin-auth/login", {
    method: "POST", redirect: "manual",
    headers: { origin, "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ passcode }),
  });
  assert.equal((await login("http://untrusted.example")).status, 403);
  const signedIn = await login(authOrigin);
  assert.equal(signedIn.status, 303);
  assert.equal(signedIn.headers.get("location"), base + "/");
  const sessionCookie = signedIn.headers.getSetCookie()[0].split(";")[0];
  assert.equal((await fetch(base + "/api/admin/site-content", {
    headers: { cookie: sessionCookie },
  })).status, 200);
  assert.equal((await request("/api/admin/site-content")).status, 401);
  const csrf = await (await request("/api/auth/csrf")).json();
  async function signIn(value) {
    return request("/api/auth/callback/credentials", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ csrfToken: csrf.csrfToken, passcode: value, callbackUrl: base, json: "true" }),
    });
  }
  await signIn("incorrect");
  assert.equal((await request("/api/admin/site-content")).status, 401);
  await signIn(passcode);
  const snapshotResponse = await request("/api/admin/site-content");
  assert.equal(snapshotResponse.status, 200);
  const snapshot = await snapshotResponse.json();
  snapshot.content.settings.headerTemplate = "standard";
  const put = () => request("/api/admin/site-content", {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(snapshot),
  });
  assert.equal((await put()).status, 200);
  assert.equal((await put()).status, 409);
  const savedContent = await (await request("/api/admin/site-content")).json();
  assert.equal(savedContent.content.settings.headerTemplate, "standard");
  const standardPage = await requestWithHost("/", "localhost:3197");
  assert.equal(standardPage.status, 200);
  assert.ok(standardPage.body.includes('class="relative z-50 transition-all duration-500 ease-out"'));
  savedContent.content.settings.headerTemplate = "floating";
  const restoreFloating = await request("/api/admin/site-content", {
    method: "PUT", headers: { "content-type": "application/json" },
    body: JSON.stringify(savedContent),
  });
  assert.equal(restoreFloating.status, 200);
  const floatingPage = await requestWithHost("/", "localhost:3197");
  assert.ok(floatingPage.body.includes('class="fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-out"'));

  const slug = "smoke-" + randomUUID();
  const article = { slug, title: "Smoke test", excerpt: "Test", body: "Test body", status: "draft" };
  const saveArticle = (value) => request("/api/admin/articles", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(value),
  });
  const draftResponse = await saveArticle(article);
  assert.equal(draftResponse.status, 200);
  const draft = (await draftResponse.json()).article;
  assert.ok(draft.createdAt && draft.updatedAt);
  assert.equal((await request("/articles/" + slug)).status, 404);
  assert.equal((await saveArticle(article)).status, 409);
  const publishedResponse = await saveArticle({ ...article, id: draft.id, status: "published" });
  assert.equal(publishedResponse.status, 200);
  assert.ok((await publishedResponse.json()).article.publishedAt);
  assert.equal((await request("/articles/" + slug)).status, 200);
  assert.equal((await request("/api/admin/articles/" + draft.id, { method: "DELETE" })).status, 204);
  assert.equal((await request("/articles/" + slug)).status, 404);
  assert.equal((await request("/")).status, 200);
  console.log("HTTP smoke passed: login, authorization, content conflicts and article lifecycle");
} finally {
  server.kill("SIGTERM");
}
