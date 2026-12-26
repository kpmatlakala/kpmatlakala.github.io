import type { PortfolioData } from "@/lib/portfolio-data";
import { stripUnknownPortfolioFields } from "@/lib/portfolio-validation";

export function getPublicPortfolioData(content: PortfolioData): PortfolioData {
  const data = stripUnknownPortfolioFields(content);
  const { settings } = data;
  const shown = (id: string) =>
    settings.sectionOrder.includes(id) && !settings.hiddenSections.includes(id);
  const visible = <T extends { visible?: boolean }>(items: T[]) =>
    items.filter((item) => item.visible !== false);
  const blankCopy = <T extends Record<string, string | boolean>>(copy: T): T =>
    Object.fromEntries(Object.entries(copy).map(([key, value]) =>
      [key, typeof value === "boolean" ? false : ""])) as T;
  const customSections = visible(settings.customSections).filter((item) => shown(item.id));
  const customIds = new Set(customSections.map((item) => item.id));
  const builtInIds = new Set([
    "hero", "about", "skills", "education", "projects", "services",
    "experience", "testimonials", "contact", "footer",
  ]);
  const sectionOrder = settings.sectionOrder.filter((id) =>
    shown(id) && (id === "projects" ? settings.projectLocations.main :
      builtInIds.has(id) || customIds.has(id))
  );
  const projectsShown = (shown("projects") && settings.projectLocations.main) ||
    settings.projectLocations.blogs;
  const profileLinksShown = shown("hero") || shown("footer") || shown("contact");
  const hero = { ...settings.siteCopy.hero };
  if (!shown("hero") || hero.availabilityBadgeVisible === false) hero.availabilityBadge = "";
  if (!shown("hero") || hero.availabilityTextVisible === false) hero.availabilityText = "";
  if (!shown("hero") || hero.downloadCvVisible === false) hero.downloadCvLabel = "";
  if (!shown("hero") || hero.viewMyWorkVisible === false) hero.viewMyWorkLabel = "";
  if (!shown("hero")) {
    hero.greeting = "";
    hero.namePrefix = "";
    hero.studyPeriod = "";
  }
  return {
    ...data,
    profile: {
      ...data.profile,
      bio: shown("about") ? data.profile.bio : "",
      title: shown("hero") ? data.profile.title : "",
      profileImage: shown("hero") ? data.profile.profileImage : "",
      bannerImage: shown("hero") ? data.profile.bannerImage : "",
      email: profileLinksShown ? data.profile.email : "",
      shortBio: "",
      phone: "",
      location: "",
      stats: [],
      socialLinks: profileLinksShown ? visible(data.profile.socialLinks) : [],
    },
    skills: shown("skills")
      ? visible(data.skills).map((group) => ({ ...group, skills: visible(group.skills) }))
      : [],
    education: shown("education") ? visible(data.education) : [],
    projects: projectsShown ? visible(data.projects) : [],
    experience: shown("experience") ? visible(data.experience) : [],
    services: shown("services") ? visible(data.services) : [],
    testimonials: shown("testimonials") ? visible(data.testimonials) : [],
    settings: {
      ...settings,
      sectionOrder,
      hiddenSections: [],
      customSections,
      siteCopy: {
        ...settings.siteCopy,
        header: {
          ...settings.siteCopy.header,
          navItems: visible(settings.siteCopy.header.navItems),
        },
        hero,
        about: shown("about") || shown("skills") || shown("education")
          ? settings.siteCopy.about : blankCopy(settings.siteCopy.about),
        experience: shown("experience")
          ? settings.siteCopy.experience : blankCopy(settings.siteCopy.experience),
        projects: projectsShown
          ? settings.siteCopy.projects : blankCopy(settings.siteCopy.projects),
        services: shown("services")
          ? settings.siteCopy.services : blankCopy(settings.siteCopy.services),
        contact: shown("contact")
          ? settings.siteCopy.contact : blankCopy(settings.siteCopy.contact),
        footer: shown("footer")
          ? settings.siteCopy.footer : blankCopy(settings.siteCopy.footer),
      },
    },
  };
}
