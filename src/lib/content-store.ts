import { isDeepStrictEqual } from "node:util";
import { PORTFOLIO_DATA } from "@/lib/constants";
import type { Article } from "@/lib/articles";
import type { Prisma } from "@/generated/prisma/client";
import { getDatabase } from "@/lib/database";
import type { PortfolioData } from "@/lib/portfolio-data";
import { isPortfolioData, stripUnknownPortfolioFields } from "@/lib/portfolio-validation";
import { normalizeStoredHeaderTemplate, resolveHeaderTemplate } from "@/lib/header-templates";

type ArticleInput = Pick<
  Article,
  "id" | "slug" | "title" | "excerpt" | "body" | "status"
>;

type ArticleRow = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
};

const portfolioInclude = {
  profile: {
    include: {
      stats: { orderBy: { position: "asc" } },
      socialLinks: { orderBy: { position: "asc" } },
    },
  },
  settings: {
    include: {
      sections: true,
      navigation: { orderBy: { position: "asc" } },
    },
  },
  skillGroups: {
    orderBy: { position: "asc" },
    include: {
      skills: {
        orderBy: { position: "asc" },
        include: { tools: { orderBy: { position: "asc" } } },
      },
    },
  },
  education: { orderBy: { position: "asc" } },
  projects: {
    orderBy: { position: "asc" },
    include: { technologies: { orderBy: { position: "asc" } } },
  },
  experiences: {
    orderBy: { position: "asc" },
    include: { achievements: { orderBy: { position: "asc" } } },
  },
  testimonials: { orderBy: { position: "asc" } },
  services: {
    orderBy: { position: "asc" },
    include: { features: { orderBy: { position: "asc" } } },
  },
} satisfies Prisma.PortfolioSiteContentInclude;

type PortfolioRecord = Prisma.PortfolioSiteContentGetPayload<{
  include: typeof portfolioInclude;
}>;

function sortByUpdatedAt(articles: Article[]) {
  return articles.sort(
    (first, second) =>
      new Date(second.updatedAt).getTime() -
      new Date(first.updatedAt).getTime()
  );
}

function addContentDefaults(content: PortfolioData): PortfolioData {
  const defaultSettings = PORTFOLIO_DATA.settings;
  const storedSettings = content.settings;
  const defaultCopy = defaultSettings.siteCopy;
  const storedCopy = storedSettings?.siteCopy;

  return {
    ...content,
    settings: {
      ...defaultSettings,
      ...storedSettings,
      headerTemplate: resolveHeaderTemplate(storedSettings?.headerTemplate),
      sectionOrder: storedSettings?.sectionOrder ?? defaultSettings.sectionOrder,
      hiddenSections:
        storedSettings?.hiddenSections ?? defaultSettings.hiddenSections,
      customSections:
        storedSettings?.customSections ?? defaultSettings.customSections,
      projectLocations: {
        ...defaultSettings.projectLocations,
        ...storedSettings?.projectLocations,
      },
      siteCopy: {
        ...defaultCopy,
        ...storedCopy,
        effects: {
          ...defaultCopy.effects,
          ...storedCopy?.effects,
        },
        header: {
          ...defaultCopy.header,
          ...storedCopy?.header,
          navItems:
            storedCopy?.header?.navItems ?? defaultCopy.header.navItems,
        },
        hero: { ...defaultCopy.hero, ...storedCopy?.hero },
        about: { ...defaultCopy.about, ...storedCopy?.about },
        experience: { ...defaultCopy.experience, ...storedCopy?.experience },
        projects: { ...defaultCopy.projects, ...storedCopy?.projects },
        services: { ...defaultCopy.services, ...storedCopy?.services },
        contact: { ...defaultCopy.contact, ...storedCopy?.contact },
        footer: { ...defaultCopy.footer, ...storedCopy?.footer },
        workAndWriting: {
          ...defaultCopy.workAndWriting,
          ...storedCopy?.workAndWriting,
        },
      },
    },
  };
}

function mapArticle(row: ArticleRow): Article {
  if (row.status !== "draft" && row.status !== "published") {
    throw new Error("Stored article has an invalid shape");
  }

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    body: row.body,
    status: row.status,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    publishedAt: row.publishedAt,
  };
}

function isUniqueViolation(error: unknown): boolean {
  return typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002";
}

function withVisibility<T extends object>(value: T, visible: boolean | null) {
  return visible === null ? value : { ...value, visible };
}

type StoredSettings = NonNullable<PortfolioRecord["settings"]>;
type SectionRow = StoredSettings["sections"][number];

function readSettings(settings: StoredSettings | null) {
  const defaults = PORTFOLIO_DATA.settings;
  if (!settings) return defaults;
  const ordered = (field: "position" | "hiddenPosition" | "customPosition") =>
    settings.sections
      .filter((row) => row[field] !== null)
      .sort((a, b) => Number(a[field]) - Number(b[field]));
  const copy = settings.siteCopy;
  if (!copy || typeof copy !== "object" || Array.isArray(copy)) {
    throw new Error("Invalid stored site copy");
  }
  const header = copy.header ?? {};
  if (typeof header !== "object" || Array.isArray(header)) {
    throw new Error("Invalid stored header copy");
  }
  return {
    headerTemplate: settings.headerTemplate,
    sectionOrder: ordered("position").map((row) => row.key),
    hiddenSections: ordered("hiddenPosition").map((row) => row.key),
    customSections: ordered("customPosition").map((row) =>
      withVisibility({ id: row.key, title: row.title, body: row.body }, row.visible)
    ),
    projectLocations: {
      main: settings.projectsOnHome ?? defaults.projectLocations.main,
      blogs: settings.projectsOnWriting ?? defaults.projectLocations.blogs,
    },
    siteCopy: {
      ...copy,
      header: {
        ...header,
        navItems: settings.useDefaultNavigation
          ? defaults.siteCopy.header.navItems
          : settings.navigation.map(({ label, href, visible }) => ({ label, href, visible })),
      },
    },
  };
}

function sectionRows(settings: PortfolioData["settings"]) {
  const rows = new Map<string, SectionRow>();
  function section(key: string) {
    let row = rows.get(key);
    if (!row) {
      row = {
        siteId: 1, key, position: null, hiddenPosition: null, customPosition: null,
        title: null, body: null, visible: null,
      };
      rows.set(key, row);
    }
    return row;
  }
  settings.sectionOrder.forEach((key, index) => { section(key).position = index; });
  settings.hiddenSections.forEach((key, index) => { section(key).hiddenPosition = index; });
  settings.customSections.forEach(({ id, title, body, visible }, index) => {
    Object.assign(section(id), { customPosition: index, title, body, visible: visible ?? null });
  });
  return [...rows.values()];
}

async function writeSettings(
  transaction: Prisma.TransactionClient,
  settings: PortfolioData["settings"],
  previous?: PortfolioData["settings"]
) {
  const { navItems, ...header } = settings.siteCopy.header;
  const fields = {
    headerTemplate: settings.headerTemplate,
    projectsOnHome: settings.projectLocations.main,
    projectsOnWriting: settings.projectLocations.blogs,
    useDefaultNavigation: false,
    siteCopy: { ...settings.siteCopy, header },
  };
  // Preserve design fields outside the current editor's contract.
  await transaction.portfolioSettings.upsert({
    where: { siteId: 1 },
    create: { siteId: 1, ...fields },
    update: fields,
  });
  if (!isDeepStrictEqual(settings.sectionOrder, previous?.sectionOrder) ||
      !isDeepStrictEqual(settings.hiddenSections, previous?.hiddenSections) ||
      !isDeepStrictEqual(settings.customSections, previous?.customSections)) {
    await transaction.portfolioSection.deleteMany({ where: { siteId: 1 } });
    const sections = sectionRows(settings);
    if (sections.length) await transaction.portfolioSection.createMany({ data: sections });
  }
  if (isDeepStrictEqual(navItems, previous?.siteCopy?.header?.navItems)) return;
  await transaction.navigationItem.deleteMany({ where: { siteId: 1 } });
  if (navItems.length) {
    await transaction.navigationItem.createMany({
      data: navItems.map(({ label, href, visible }, position) => ({
        siteId: 1, position, label, href, visible,
      })),
    });
  }
}

function mapPortfolioRecord(site: PortfolioRecord): unknown {
  const defaults = PORTFOLIO_DATA;
  const profile = site.profile
    ? {
        name: site.profile.name,
        title: site.profile.title,
        shortBio: site.profile.shortBio,
        bio: site.profile.bio,
        profileImage: site.profile.profileImage ?? "",
        bannerImage: site.profile.bannerImage ?? "",
        email: site.profile.email,
        phone: site.profile.phone,
        location: site.profile.location,
        stats: site.profile.stats.map((stat) =>
          withVisibility(
            { label: stat.label, value: stat.value },
            stat.visible
          )
        ),
        socialLinks: site.profile.socialLinks.map((link) =>
          withVisibility(
            { platform: link.platform, url: link.url, label: link.label },
            link.visible
          )
        ),
      }
    : defaults.profile;

  return {
    profile,
    skills: site.skillGroups.map((group) =>
      withVisibility(
        {
          category: group.category,
          skills: group.skills.map((skill) =>
            withVisibility(
              {
                name: skill.name,
                level: skill.level,
                tools: skill.tools.map((tool) => tool.name),
              },
              skill.visible
            )
          ),
        },
        group.visible
      )
    ),
    education: site.education.map((entry) =>
      withVisibility(
        {
          id: entry.id,
          ...(entry.degree === null ? {} : { degree: entry.degree }),
          ...(entry.course === null ? {} : { course: entry.course }),
          institution: entry.institution,
          duration: entry.duration,
          location: entry.location,
          description: entry.description,
        },
        entry.visible
      )
    ),
    projects: site.projects.map((project) =>
      withVisibility(
        {
          id: project.id,
          title: project.title,
          category: project.category,
          description: project.description,
          image: project.image ?? "",
          year: project.year,
          tech: project.technologies.map((technology) => technology.name),
          status: project.status,
          liveUrl: project.liveUrl,
          githubUrl: project.githubUrl,
          featured: project.featured,
        },
        project.visible
      )
    ),
    experience: site.experiences.map((entry) =>
      withVisibility(
        {
          id: entry.id,
          company: entry.company,
          location: entry.location,
          position: entry.positionName,
          duration: entry.duration,
          type: entry.type,
          description: entry.description,
          achievements: entry.achievements.map(
            (achievement) => achievement.description
          ),
        },
        entry.visible
      )
    ),
    testimonials: site.testimonials.map((testimonial) =>
      withVisibility(
        {
          id: testimonial.id,
          name: testimonial.name,
          role: testimonial.role,
          image: testimonial.image ?? "",
          quote: testimonial.quote,
        },
        testimonial.visible
      )
    ),
    services: site.services.map((service) =>
      withVisibility(
        {
          id: service.id,
          title: service.title,
          description: service.description,
          features: service.features.map((feature) => feature.label),
        },
        service.visible
      )
    ),
    settings: readSettings(site.settings),
  };
}

async function writeSkills(
  tx: Prisma.TransactionClient,
  groups: PortfolioData["skills"]
) {
  await tx.skillCategory.deleteMany({ where: { siteId: 1 } });
  if (!groups.length) return;

  // PostgreSQL need not return inserted rows in input order. Match by saved positions.
  const categories = await tx.skillCategory.createManyAndReturn({
    data: groups.map(({ category, visible }, position) => ({
      siteId: 1, position, category, visible: visible ?? null,
    })),
    select: { id: true, position: true },
  });
  const byCategory = new Map(categories.map(({ id, position }) => [id, groups[position]]));
  const skills = categories.flatMap(({ id, position: groupPosition }) =>
    groups[groupPosition].skills.map(({ name, level, visible }, position) => ({
      categoryId: id, position, name, level, visible: visible ?? null,
    }))
  );
  if (!skills.length) return;
  const inserted = await tx.portfolioSkill.createManyAndReturn({
    data: skills,
    select: { id: true, categoryId: true, position: true },
  });
  const tools = inserted.flatMap(({ id, categoryId, position: skillPosition }) => {
    const group = byCategory.get(categoryId);
    if (!group) throw new Error("Missing category for a saved skill");
    return group.skills[skillPosition].tools.map((name, position) => ({
      skillId: id, position, name,
    }));
  });
  if (tools.length) await tx.skillTool.createMany({ data: tools });
}

async function writeProfile(
  tx: Prisma.TransactionClient,
  profile: PortfolioData["profile"],
  previous?: PortfolioData["profile"]
) {
  const { stats, socialLinks, ...details } = profile;
  const fields = {
    ...details,
    profileImage: details.profileImage || null,
    bannerImage: details.bannerImage || null,
  };
  await tx.portfolioProfile.upsert({
    where: { siteId: 1 },
    create: { siteId: 1, ...fields },
    update: fields,
  });
  if (!isDeepStrictEqual(stats, previous?.stats)) {
    await tx.profileStat.deleteMany({ where: { profileId: 1 } });
    if (stats.length) await tx.profileStat.createMany({
      data: stats.map((stat, position) => ({ ...stat, profileId: 1, position, visible: stat.visible ?? null })),
    });
  }
  if (!isDeepStrictEqual(socialLinks, previous?.socialLinks)) {
    await tx.socialLink.deleteMany({ where: { profileId: 1 } });
    if (socialLinks.length) await tx.socialLink.createMany({
      data: socialLinks.map((link, position) => ({ ...link, profileId: 1, position, visible: link.visible ?? null })),
    });
  }
}

function mediaSources(content: PortfolioData) {
  return new Set([
    content.profile.profileImage,
    content.profile.bannerImage,
    content.settings?.siteCopy?.header?.resumeHref,
    ...content.projects.map((item) => item.image),
    ...content.testimonials.map((item) => item.image),
  ].filter(Boolean));
}

async function writePortfolioChanges(
  tx: Prisma.TransactionClient,
  content: PortfolioData,
  previous?: PortfolioData
) {
  const known = previous && mediaSources(previous);
  const sources = [...mediaSources(content)].filter((source) => !known?.has(source));
  if (sources.length) {
    await tx.mediaAsset.createMany({
      data: sources.map((source) => ({ source })),
      skipDuplicates: true,
    });
  }

  if (!isDeepStrictEqual(content.profile, previous?.profile)) {
    await writeProfile(tx, content.profile, previous?.profile);
  }
  if (!isDeepStrictEqual(content.skills, previous?.skills)) {
    await writeSkills(tx, content.skills);
  }
  if (!isDeepStrictEqual(content.education, previous?.education)) {
    await tx.educationEntry.deleteMany({ where: { siteId: 1 } });
    if (content.education.length) await tx.educationEntry.createMany({
      data: content.education.map((entry, position) => ({
        ...entry, siteId: 1, position, degree: entry.degree ?? null,
        course: entry.course ?? null, visible: entry.visible ?? null,
      })),
    });
  }
  if (!isDeepStrictEqual(content.projects, previous?.projects)) {
    await tx.portfolioProject.deleteMany({ where: { siteId: 1 } });
    const projects = content.projects.map((project, position) => ({
      id: project.id, siteId: 1, position, title: project.title,
      category: project.category, description: project.description,
      image: project.image || null, year: project.year, status: project.status,
      liveUrl: project.liveUrl ?? null, githubUrl: project.githubUrl ?? null,
      featured: project.featured, visible: project.visible ?? null,
    }));
    const technologies = content.projects.flatMap(({ id, tech }) =>
      tech.map((name, position) => ({ projectId: id, position, name }))
    );
    if (projects.length) await tx.portfolioProject.createMany({ data: projects });
    if (technologies.length) await tx.projectTechnology.createMany({ data: technologies });
  }
  if (!isDeepStrictEqual(content.experience, previous?.experience)) {
    await tx.experienceEntry.deleteMany({ where: { siteId: 1 } });
    const experiences = content.experience.map((entry, position) => ({
      id: entry.id, siteId: 1, position, company: entry.company, location: entry.location,
      positionName: entry.position, duration: entry.duration, type: entry.type,
      description: entry.description, visible: entry.visible ?? null,
    }));
    const achievements = content.experience.flatMap((entry) =>
      entry.achievements.map((description, position) => ({
        experienceId: entry.id, position, description,
      }))
    );
    if (experiences.length) await tx.experienceEntry.createMany({ data: experiences });
    if (achievements.length) await tx.experienceAchievement.createMany({ data: achievements });
  }
  if (!isDeepStrictEqual(content.testimonials, previous?.testimonials)) {
    await tx.testimonial.deleteMany({ where: { siteId: 1 } });
    if (content.testimonials.length) await tx.testimonial.createMany({
      data: content.testimonials.map((item, position) => ({
        ...item, siteId: 1, position, image: item.image || null, visible: item.visible ?? null,
      })),
    });
  }
  if (!isDeepStrictEqual(content.services, previous?.services)) {
    await tx.portfolioService.deleteMany({ where: { siteId: 1 } });
    const services = content.services.map(({ id, title, description, visible }, position) => ({
      id, siteId: 1, position, title, description, visible: visible ?? null,
    }));
    const features = content.services.flatMap((service) =>
      service.features.map((label, position) => ({ serviceId: service.id, position, label }))
    );
    if (services.length) await tx.portfolioService.createMany({ data: services });
    if (features.length) await tx.serviceFeature.createMany({ data: features });
  }
  // Always persist the resolved header, even if a retired database value
  // fell back to the same selection as the revision. Lists are diffed separately.
  await writeSettings(tx, content.settings, previous?.settings);
}

export async function getPortfolioSnapshot(): Promise<{
  content: PortfolioData;
  version: number | null;
}> {
  const portfolio = await getDatabase().portfolioSiteContent.findUnique({
    where: { id: 1 },
    include: portfolioInclude,
  });
  let content: unknown = portfolio
    ? mapPortfolioRecord(portfolio)
    : PORTFOLIO_DATA;
  content = normalizeStoredHeaderTemplate(content);
  if (!isPortfolioData(content)) {
    throw new Error("Stored portfolio content has an invalid shape");
  }
  return { content: addContentDefaults(content), version: portfolio?.version ?? null };
}

export async function getPortfolioData(): Promise<PortfolioData> {
  return (await getPortfolioSnapshot()).content;
}

export class PortfolioSaveStartTimeout extends Error {
  constructor(cause: unknown) {
    super("Timed out starting the portfolio save transaction", { cause });
    this.name = "PortfolioSaveStartTimeout";
  }
}

export async function savePortfolioData(
  content: PortfolioData,
  expectedVersion: number | null
) {
  const normalizedContent = addContentDefaults(stripUnknownPortfolioFields(content));
  const db = getDatabase();
  let started = false;
  try {
    return await db.$transaction(async (transaction) => {
      started = true;
      const updatedAt = new Date().toISOString();
      let nextVersion: number;
      if (expectedVersion === null) {
        await transaction.portfolioSiteContent.create({
          data: { id: 1, updatedAt, version: 1 },
        });
        nextVersion = 1;
      } else {
        const result = await transaction.portfolioSiteContent.updateMany({
          where: { id: 1, version: expectedVersion },
          data: { updatedAt, version: { increment: 1 } },
        });
        if (result.count !== 1) return null;
        nextVersion = expectedVersion + 1;
      }

      // The version guard above serializes writers. Only trust the server's
      // snapshot for that exact base version, never a client-supplied diff.
      const base = expectedVersion === null ? null : await transaction.portfolioRevision.findUnique({
        where: { siteId_version: { siteId: 1, version: expectedVersion } },
        select: { snapshot: true },
      });
      const previous = base && isPortfolioData(base.snapshot) ? base.snapshot : undefined;
      await writePortfolioChanges(transaction, normalizedContent, previous);
      await transaction.portfolioRevision.create({
        data: {
          siteId: 1,
          version: nextVersion,
          snapshot: JSON.parse(JSON.stringify(normalizedContent)) as Prisma.InputJsonValue,
        },
      });
      return { content: normalizedContent, version: nextVersion };
    }, { maxWait: 15_000, timeout: 30_000 });
  } catch (error) {
    // P2028 also covers failures after starting. Only a missed start is safe to retry here.
    if (!started && typeof error === "object" && error !== null &&
        "code" in error && error.code === "P2028") {
      throw new PortfolioSaveStartTimeout(error);
    }
    if (expectedVersion === null && isUniqueViolation(error)) return null;
    throw error;
  }
}

export async function getPublishedArticles(): Promise<Article[]> {
  const rows = await getDatabase().portfolioArticle.findMany({
    where: { status: "published" },
    orderBy: { publishedAt: "desc" },
  });
  return rows.map(mapArticle);
}

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  const row = await getDatabase().portfolioArticle.findFirst({
    where: { slug, status: "published" },
  });
  return row ? mapArticle(row) : null;
}

export async function getAllArticles(): Promise<Article[]> {
  const rows = await getDatabase().portfolioArticle.findMany({
    orderBy: { updatedAt: "desc" },
  });
  return sortByUpdatedAt(rows.map(mapArticle));
}

export async function saveArticle(article: ArticleInput): Promise<Article | null> {
  const prisma = getDatabase();
  const existing = await prisma.portfolioArticle.findUnique({
    where: { id: article.id },
  });
  const slugOwner = await prisma.portfolioArticle.findUnique({
    where: { slug: article.slug },
  });
  if (slugOwner && slugOwner.id !== article.id) {
    return null;
  }

  const now = new Date().toISOString();
  const savedArticle = {
    ...article,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
    publishedAt:
      article.status === "published"
        ? existing?.publishedAt ?? now
        : null,
  };

  try {
    const saved = await prisma.portfolioArticle.upsert({
      where: { id: article.id },
      create: savedArticle,
      update: {
        slug: savedArticle.slug,
        title: savedArticle.title,
        excerpt: savedArticle.excerpt,
        body: savedArticle.body,
        status: savedArticle.status,
        updatedAt: savedArticle.updatedAt,
        publishedAt: savedArticle.publishedAt,
      },
    });
    return mapArticle(saved);
  } catch (error) {
    if (isUniqueViolation(error)) {
      return null;
    }
    throw error;
  }

}

export async function deleteArticle(id: string): Promise<void> {
  await getDatabase().portfolioArticle.deleteMany({ where: { id } });
}
