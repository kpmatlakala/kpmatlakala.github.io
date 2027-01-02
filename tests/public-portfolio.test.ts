import assert from "node:assert/strict";
import test from "node:test";
import { PORTFOLIO_DATA } from "@/lib/constants";
import { isPortfolioData } from "@/lib/portfolio-validation";
import type { PortfolioData } from "@/lib/portfolio-data";
import { getPublicPortfolioData } from "@/lib/public-portfolio";

test("public responses omit hidden records and unknown editor fields", () => {
  const content: PortfolioData = structuredClone(PORTFOLIO_DATA);
  content.projects[0].visible = false;
  content.projects[0].title = "PRIVATE_PROJECT";
  content.settings.hiddenSections = ["experience", "custom-private"];
  content.settings.sectionOrder.push("custom-private", "custom-public");
  content.settings.customSections = [
    { id: "custom-private", title: "PRIVATE_SECTION", body: "Private" },
    { id: "custom-public", title: "Public section", body: "Public" },
  ];
  content.settings.siteCopy.hero.availabilityTextVisible = false;
  content.settings.siteCopy.hero.availabilityText = "PRIVATE_HERO_COPY";
  Object.assign(content.profile, { internalNote: "PRIVATE_EXTRA_FIELD" });
  const result = getPublicPortfolioData(content);
  const serialized = JSON.stringify(result);
  for (const secret of [
    "PRIVATE_PROJECT", "PRIVATE_SECTION", "PRIVATE_HERO_COPY", "PRIVATE_EXTRA_FIELD",
  ]) assert.ok(!serialized.includes(secret));
  assert.deepEqual(result.experience, []);
  assert.equal(result.settings.customSections[0].title, "Public section");
  assert.equal(content.projects[0].title, "PRIVATE_PROJECT");
});

test("blog projects remain visible when the homepage projects section is off", () => {
  const content: PortfolioData = structuredClone(PORTFOLIO_DATA);
  content.settings.projectLocations = { main: false, blogs: true };
  assert.equal(getPublicPortfolioData(content).projects.length, content.projects.length);
  content.settings.projectLocations.blogs = false;
  assert.deepEqual(getPublicPortfolioData(content).projects, []);
});

test("the admin parallax setting defaults on and remains in public settings", () => {
  const content: PortfolioData = structuredClone(PORTFOLIO_DATA);
  assert.equal(content.settings.siteCopy.effects.heroAboutParallax, true);

  content.settings.siteCopy.effects.heroAboutParallax = false;
  assert.ok(isPortfolioData(content));
  assert.equal(
    getPublicPortfolioData(content).settings.siteCopy.effects.heroAboutParallax,
    false
  );
});

test("the reduced-motion override defaults on, preserves explicit opt-out, and rejects invalid values", () => {
  const content: PortfolioData = structuredClone(PORTFOLIO_DATA);
  assert.equal(content.settings.siteCopy.effects.ignoreReducedMotion, true);
  assert.equal(getPublicPortfolioData(content).settings.siteCopy.effects.ignoreReducedMotion, true);
  content.settings.siteCopy.effects.ignoreReducedMotion = false;
  assert.ok(isPortfolioData(content));
  assert.equal(getPublicPortfolioData(content).settings.siteCopy.effects.ignoreReducedMotion, false);
  const legacy = structuredClone(content);
  Reflect.deleteProperty(legacy.settings.siteCopy.effects, "ignoreReducedMotion");
  assert.ok(isPortfolioData(legacy));
  Object.assign(content.settings.siteCopy.effects, { ignoreReducedMotion: "yes" });
  assert.equal(isPortfolioData(content), false);
});
