import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import FloatingHeader from "@/components/Header/FloatingHeader";
import { PortfolioDataProvider } from "@/lib/portfolio-context";
import assert from "node:assert/strict";
import test from "node:test";
import { PORTFOLIO_DATA } from "@/lib/constants";
import {
  DEFAULT_HEADER_TEMPLATE, HEADER_TEMPLATES, normalizeStoredHeaderTemplate,
  resolveHeaderTemplate,
} from "@/lib/header-templates";
import { isPortfolioData } from "@/lib/portfolio-validation";
import { getPublicPortfolioData } from "@/lib/public-portfolio";

test("header catalogue defaults to the existing floating layout", () => {
  assert.equal(DEFAULT_HEADER_TEMPLATE, "floating");
  assert.deepEqual(HEADER_TEMPLATES.map(({ id }) => id), ["floating", "standard"]);
  assert.equal(PORTFOLIO_DATA.settings.headerTemplate, "floating");
  assert.equal(resolveHeaderTemplate("standard"), "standard");
  for (const value of [undefined, null, "unknown", "", 42]) {
    assert.equal(resolveHeaderTemplate(value), "floating");
  }
});

test("saved selections remain public and invalid submissions are rejected", () => {
  const content = structuredClone(PORTFOLIO_DATA);
  content.settings.headerTemplate = "standard";
  assert.ok(isPortfolioData(content));
  assert.equal(getPublicPortfolioData(content).settings.headerTemplate, "standard");
  const invalid = { ...content, settings: { ...content.settings, headerTemplate: "unknown" } };
  assert.equal(isPortfolioData(invalid), false);
});

test("legacy stored selections fall back without changing other content", () => {
  const content = structuredClone(PORTFOLIO_DATA);
  const legacySettings: Partial<typeof content.settings> = { ...content.settings };
  delete legacySettings.headerTemplate;
  const missing = { ...content, settings: legacySettings };
  assert.ok(isPortfolioData(normalizeStoredHeaderTemplate(missing)));
  const invalid = { ...content, settings: { ...content.settings, headerTemplate: "old-layout" } };
  const normalized = normalizeStoredHeaderTemplate(invalid);
  assert.deepEqual(normalized, content);
  assert.equal(invalid.settings.headerTemplate, "old-layout");
  assert.equal(normalizeStoredHeaderTemplate(null), null);
});

test("both header templates share fixed navigation and have distinct layouts", () => {
  const markupByTemplate = new Map<string, string>();

  for (const headerTemplate of ["floating", "standard"] as const) {
    const content = structuredClone(PORTFOLIO_DATA);
    content.settings.headerTemplate = headerTemplate;
    const markup = renderToStaticMarkup(
      PortfolioDataProvider({
        value: content,
        children: React.createElement(FloatingHeader, { activeSection: "home" }),
      })
    );
    markupByTemplate.set(headerTemplate, markup);
    assert.match(markup, new RegExp('data-header-template="' + headerTemplate + '"'));
    assert.match(markup, /<header[^>]*class="fixed inset-x-0 top-0 /);
    assert.match(markup, /aria-label="Primary navigation"/);
    assert.match(markup, /aria-label="Open menu"/);
  }

  assert.match(markupByTemplate.get("floating")!, /rounded-full border border-border\/20/);
  assert.match(markupByTemplate.get("standard")!, /border-b border-border bg-background/);
  assert.match(markupByTemplate.get("standard")!, /class="flex gap-6"/);
});
