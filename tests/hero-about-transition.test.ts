import assert from "node:assert/strict";
import test from "node:test";
import { DEFAULT_MOTION_PREFERENCES, parseMotionPreferences } from "@/lib/motion-preferences";
import {
  getHeroAboutProgress,
  getVisibleSectionOrder,
  hasAdjacentHeroAboutSections,
} from "@/lib/hero-about-transition";

test("Hero to About transition requires both sections to be visible and adjacent", () => {
  const available = ["hero", "about", "projects"];
  const visible = getVisibleSectionOrder(
    ["hero", "about", "projects"],
    [],
    available
  );
  assert.equal(hasAdjacentHeroAboutSections(visible, 0), true);

  const hiddenAbout = getVisibleSectionOrder(
    ["hero", "about", "projects"],
    ["about"],
    available
  );
  assert.equal(hasAdjacentHeroAboutSections(hiddenAbout, 0), false);

  const reordered = getVisibleSectionOrder(
    ["hero", "projects", "about"],
    [],
    available
  );
  assert.equal(hasAdjacentHeroAboutSections(reordered, 0), false);

  const missingAbout = getVisibleSectionOrder(["hero", "about"], [], ["hero"]);
  assert.equal(hasAdjacentHeroAboutSections(missingAbout, 0), false);
});

test("Hero transition progress follows About section viewport geometry", () => {
  assert.equal(getHeroAboutProgress(900, 900), 0);
  assert.equal(getHeroAboutProgress(450, 900), 0.5);
  assert.equal(getHeroAboutProgress(0, 900), 1);
  assert.equal(getHeroAboutProgress(-100, 900), 1);
  assert.equal(getHeroAboutProgress(900, 0), 0);
});

test("hidden intervening sections and invalid pair indices follow the rendered CMS order", () => {
  const rendered = getVisibleSectionOrder(
    ["contact", "hero", "skills", "about"],
    ["skills"],
    ["contact", "hero", "skills", "about"]
  );
  assert.deepEqual(rendered, ["contact", "hero", "about"]);
  assert.equal(hasAdjacentHeroAboutSections(rendered, 1), true);
  assert.equal(hasAdjacentHeroAboutSections(["about", "hero"], 0), false);
  assert.equal(hasAdjacentHeroAboutSections(["hero"], 0), false);
  assert.equal(hasAdjacentHeroAboutSections(["hero", "about"], -1), false);
  assert.equal(getHeroAboutProgress(1200, 900), 0);
  assert.equal(getHeroAboutProgress(200, 400), 0.5);
});


test("local motion preferences default on and preserve independent explicit choices", () => {
  assert.deepEqual(parseMotionPreferences(null), { parallaxEnabled: true, ignoreReducedMotion: true });
  assert.deepEqual(parseMotionPreferences('{"parallaxEnabled":false,"ignoreReducedMotion":false}'), { parallaxEnabled: false, ignoreReducedMotion: false });
  assert.deepEqual(parseMotionPreferences('{"parallaxEnabled":false}'), { parallaxEnabled: false, ignoreReducedMotion: true });
  assert.deepEqual(parseMotionPreferences('{"ignoreReducedMotion":false,"unrelated":true}'), { parallaxEnabled: true, ignoreReducedMotion: false });
});

test("malformed local preferences recover to safe typed defaults", () => {
  for (const value of ["{", "null", "[]", "false", "42", '{"parallaxEnabled":"false","ignoreReducedMotion":0}']) {
    assert.deepEqual(parseMotionPreferences(value), DEFAULT_MOTION_PREFERENCES);
  }
});
