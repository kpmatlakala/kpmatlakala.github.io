import assert from "node:assert/strict";
import test from "node:test";
import { PORTFOLIO_DATA } from "@/lib/constants";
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
