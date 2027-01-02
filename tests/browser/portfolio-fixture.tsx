import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { PortfolioLanding } from "../../src/components/portfolio/PortfolioLanding";
import { AdminDashboard } from "../../src/components/admin/AdminDashboard";
import { PortfolioDataProvider } from "../../src/lib/portfolio-context";
import { PORTFOLIO_DATA } from "../../src/lib/constants";
import { MotionPreferenceProvider, useMotionPreferences } from "../../src/components/ui/MotionPreferenceProvider";
import { ThemeProvider } from "../../src/components/ui/ThemeProvider";

type Options = { template?: string; theme?: string; layout?: string; long?: string; longNav?: string; parallax?: string; admin?: string; override?: string; legacyEffects?: string };
declare global { interface Window { updateFixture: (options: Options) => void } }

function Fixture() {
  const { isInitialized, setPreference } = useMotionPreferences();
  const [options, setOptions] = useState<Options>(Object.fromEntries(new URLSearchParams(location.search)));
  window.updateFixture = (next) => setOptions((current) => ({ ...current, ...next }));
  useEffect(() => {
    if (!isInitialized) return;
    if (options.parallax) setPreference("parallaxEnabled", options.parallax !== "disabled");
    if (options.override) setPreference("ignoreReducedMotion", options.override === "yes");
    // Options emulate a visitor preference only when explicitly supplied by a case.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isInitialized, options.parallax, options.override]);
  const data = structuredClone(PORTFOLIO_DATA);
  data.settings.headerTemplate = options.template === "standard" ? "standard" : "floating";
  data.settings.siteCopy.effects.heroAboutParallax = options.parallax !== "disabled";
  data.settings.siteCopy.effects.ignoreReducedMotion = options.override ? options.override === "yes" : PORTFOLIO_DATA.settings.siteCopy.effects.ignoreReducedMotion;
  if (options.legacyEffects === "disabled") {
    data.settings.siteCopy.effects.heroAboutParallax = false;
    data.settings.siteCopy.effects.ignoreReducedMotion = false;
  }
  data.settings.sectionOrder = ["hero", "about", "skills", "education", "contact", "footer"];
  if (options.layout === "hidden-about") data.settings.hiddenSections = ["about"];
  if (options.layout === "hidden-hero") data.settings.hiddenSections = ["hero"];
  if (options.layout === "separated") data.settings.sectionOrder = ["hero", "skills", "about", "contact"];
  if (options.layout === "reversed") data.settings.sectionOrder = ["about", "hero", "skills", "contact"];
  if (options.layout === "hidden-between") {
    data.settings.sectionOrder = ["hero", "skills", "about", "contact"];
    data.settings.hiddenSections = ["skills"];
  }
  if (options.long === "yes") {
    data.profile.title = (data.profile.title + " ? ").repeat(18);
    data.profile.bio = (data.profile.bio + " ").repeat(15);
  }
  if (options.longNav === "yes") {
    data.settings.siteCopy.header.navItems = data.settings.siteCopy.header.navItems.map(
      (item) => ({ ...item, label: item.label + " navigation destination" })
    );
  }
  const application = options.admin === "yes" ? (
    <AdminDashboard portfolioData={data} portfolioVersion={1} articles={[]} adminName="Kabelo" />
  ) : (
    <PortfolioLanding />
  );
  return (
    <ThemeProvider key={options.theme} defaultTheme={options.theme === "dark" ? "dark" : "light"}>
      <PortfolioDataProvider value={data}>{application}</PortfolioDataProvider>
    </ThemeProvider>
  );
}
createRoot(document.getElementById("root")!).render(<MotionPreferenceProvider><Fixture /></MotionPreferenceProvider>);
