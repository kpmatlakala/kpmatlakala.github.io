import assert from "node:assert/strict";
import test from "node:test";
import { randomUUID } from "node:crypto";
import { PORTFOLIO_DATA } from "@/lib/constants";
import { getDatabase } from "@/lib/database";
import { allowAdminLogin } from "@/lib/admin-login-limits";
import {
  getArticleBySlug, getPortfolioSnapshot, saveArticle, savePortfolioData,
} from "@/lib/content-store";

const enabled = process.env.RUN_DATABASE_TESTS === "1";

test("PostgreSQL content, articles and shared login limits", { skip: !enabled }, async () => {
  const url = new URL(process.env.DATABASE_URL ?? "postgresql://invalid");
  assert.ok(["localhost", "127.0.0.1"].includes(url.hostname));
  assert.equal(url.pathname, "/portfolio_test");
  const db = getDatabase();
  try {
    // This test only runs against the explicitly named disposable local database.
    await db.adminLoginRateLimit.deleteMany();
    await db.portfolioArticle.deleteMany();
    await db.portfolioSiteContent.deleteMany();
    const initial = await getPortfolioSnapshot();
    assert.equal(initial.version, null);
    const first = await savePortfolioData(initial.content, null);
    assert.equal(first?.version, 1);
    assert.equal(await savePortfolioData(initial.content, null), null);
    assert.equal(await db.portfolioProfile.count(), 1);
    assert.equal(await db.skillCategory.count(), initial.content.skills.length);
    assert.equal(await db.educationEntry.count(), initial.content.education.length);
    assert.equal(await db.portfolioProject.count(), initial.content.projects.length);
    assert.equal(await db.experienceEntry.count(), initial.content.experience.length);
    assert.equal(await db.testimonial.count(), initial.content.testimonials.length);
    assert.equal(await db.portfolioService.count(), initial.content.services.length);
    assert.equal(
      await db.projectTechnology.count(),
      initial.content.projects.reduce((total, project) => total + project.tech.length, 0)
    );
    assert.deepEqual((await getPortfolioSnapshot()).content, initial.content);
    const second = await savePortfolioData(initial.content, 1);
    assert.equal(second?.version, 2);
    assert.equal(await savePortfolioData(initial.content, 1), null);
    assert.equal((await getPortfolioSnapshot()).version, 2);
    const competing = await Promise.all([
      savePortfolioData(initial.content, 2),
      savePortfolioData(initial.content, 2),
    ]);
    assert.equal(competing.filter(Boolean).length, 1);
    assert.equal((await getPortfolioSnapshot()).version, 3);

    const standard = structuredClone(initial.content);
    standard.settings.headerTemplate = "standard";
    assert.equal((await savePortfolioData(standard, 3))?.version, 4);
    assert.equal((await getPortfolioSnapshot()).content.settings.headerTemplate, "standard");
    const legacy = { ...standard, settings: { ...standard.settings, headerTemplate: "retired" } };
    await db.portfolioSettings.update({
      where: { siteId: 1 },
      data: { headerTemplate: legacy.settings.headerTemplate },
    });
    assert.equal((await getPortfolioSnapshot()).content.settings.headerTemplate, "floating");
    assert.equal(initial.content.profile.name, PORTFOLIO_DATA.profile.name);

    const article = {
      id: randomUUID(), slug: "test-article", title: "Test",
      excerpt: "Summary", body: "Body", status: "draft" as const,
    };
    const draft = await saveArticle(article);
    assert.ok(draft?.createdAt && draft.updatedAt);
    assert.equal(await getArticleBySlug(article.slug), null);
    assert.equal(await saveArticle({ ...article, id: randomUUID() }), null);
    const published = await saveArticle({ ...article, status: "published" });
    assert.ok(published?.publishedAt);
    assert.equal((await getArticleBySlug(article.slug))?.id, article.id);

    process.env.TRUST_PROXY_HEADERS = "true";
    process.env.NEXTAUTH_SECRET = "local-test-secret";
    const headers = { "x-forwarded-for": "192.0.2.1" };
    for (let attempt = 0; attempt < 5; attempt++) {
      assert.equal(await allowAdminLogin(headers), true);
    }
    assert.equal(await allowAdminLogin(headers), false);
    assert.equal(await allowAdminLogin({ "x-forwarded-for": "192.0.2.2" }), true);
    const concurrent = await Promise.all(Array.from({ length: 8 }, () =>
      allowAdminLogin({ "x-forwarded-for": "192.0.2.3" })
    ));
    assert.equal(concurrent.filter(Boolean).length, 5);
    const buckets = await db.adminLoginRateLimit.findMany();
    assert.ok(buckets.every((bucket) => !bucket.key.includes("192.0.2.")));
  } finally {
    await db.$disconnect();
  }
});
