import { PORTFOLIO_DATA } from "@/lib/constants";
import type { Article } from "@/lib/articles";
import type { Prisma } from "@/generated/prisma/client";
import { getDatabase } from "@/lib/database";
import type { PortfolioData } from "@/lib/portfolio-data";
import { isPortfolioData } from "@/lib/portfolio-validation";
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
  settings: true,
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

function mapPortfolioRecord(site: PortfolioRecord): unknown {
  const defaults = PORTFOLIO_DATA;
  const profile = site.profile
    ? {
        name: site.profile.name,
        title: site.profile.title,
        shortBio: site.profile.shortBio,
        bio: site.profile.bio,
        profileImage: site.profile.profileImage,
        bannerImage: site.profile.bannerImage,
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
          image: project.image,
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
          image: testimonial.image,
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
    settings: {
      headerTemplate: site.settings?.headerTemplate ?? defaults.settings.headerTemplate,
      sectionOrder: site.settings?.sectionOrder ?? defaults.settings.sectionOrder,
      hiddenSections:
        site.settings?.hiddenSections ?? defaults.settings.hiddenSections,
      customSections:
        site.settings?.customSections ?? defaults.settings.customSections,
      projectLocations:
        site.settings?.projectLocations ?? defaults.settings.projectLocations,
      siteCopy: site.settings?.siteCopy ?? defaults.settings.siteCopy,
    },
  };
}

async function replacePortfolioRows(
  transaction: Prisma.TransactionClient,
  content: PortfolioData
) {
  await transaction.portfolioProfile.deleteMany({ where: { siteId: 1 } });
  await transaction.skillCategory.deleteMany({ where: { siteId: 1 } });
  await transaction.educationEntry.deleteMany({ where: { siteId: 1 } });
  await transaction.portfolioProject.deleteMany({ where: { siteId: 1 } });
  await transaction.experienceEntry.deleteMany({ where: { siteId: 1 } });
  await transaction.testimonial.deleteMany({ where: { siteId: 1 } });
  await transaction.portfolioService.deleteMany({ where: { siteId: 1 } });
  await transaction.portfolioSettings.deleteMany({ where: { siteId: 1 } });

  await transaction.portfolioProfile.create({
    data: {
      siteId: 1,
      ...content.profile,
      stats: {
        create: content.profile.stats.map((stat, position) => ({
          ...stat,
          position,
          visible: stat.visible ?? null,
        })),
      },
      socialLinks: {
        create: content.profile.socialLinks.map((link, position) => ({
          ...link,
          position,
          visible: link.visible ?? null,
        })),
      },
    },
  });

  for (const [position, group] of content.skills.entries()) {
    await transaction.skillCategory.create({
      data: {
        siteId: 1,
        position,
        category: group.category,
        visible: group.visible ?? null,
        skills: {
          create: group.skills.map((skill, skillPosition) => ({
            position: skillPosition,
            name: skill.name,
            level: skill.level,
            visible: skill.visible ?? null,
            tools: {
              create: skill.tools.map((name, toolPosition) => ({
                name,
                position: toolPosition,
              })),
            },
          })),
        },
      },
    });
  }

  for (const [position, entry] of content.education.entries()) {
    await transaction.educationEntry.create({
      data: {
        id: entry.id,
        siteId: 1,
        position,
        degree: entry.degree ?? null,
        course: entry.course ?? null,
        institution: entry.institution,
        duration: entry.duration,
        location: entry.location,
        description: entry.description,
        visible: entry.visible ?? null,
      },
    });
  }

  for (const [position, project] of content.projects.entries()) {
    await transaction.portfolioProject.create({
      data: {
        id: project.id,
        siteId: 1,
        position,
        title: project.title,
        category: project.category,
        description: project.description,
        image: project.image,
        year: project.year,
        status: project.status,
        liveUrl: project.liveUrl ?? null,
        githubUrl: project.githubUrl ?? null,
        featured: project.featured,
        visible: project.visible ?? null,
        technologies: {
          create: project.tech.map((name, technologyPosition) => ({
            name,
            position: technologyPosition,
          })),
        },
      },
    });
  }

  for (const [position, entry] of content.experience.entries()) {
    await transaction.experienceEntry.create({
      data: {
        id: entry.id,
        siteId: 1,
        position,
        company: entry.company,
        location: entry.location,
        positionName: entry.position,
        duration: entry.duration,
        type: entry.type,
        description: entry.description,
        visible: entry.visible ?? null,
        achievements: {
          create: entry.achievements.map((description, achievementPosition) => ({
            description,
            position: achievementPosition,
          })),
        },
      },
    });
  }

  for (const [position, testimonial] of content.testimonials.entries()) {
    await transaction.testimonial.create({
      data: {
        id: testimonial.id,
        siteId: 1,
        position,
        name: testimonial.name,
        role: testimonial.role,
        image: testimonial.image,
        quote: testimonial.quote,
        visible: testimonial.visible ?? null,
      },
    });
  }

  for (const [position, service] of content.services.entries()) {
    await transaction.portfolioService.create({
      data: {
        id: service.id,
        siteId: 1,
        position,
        title: service.title,
        description: service.description,
        visible: service.visible ?? null,
        features: {
          create: service.features.map((label, featurePosition) => ({
            label,
            position: featurePosition,
          })),
        },
      },
    });
  }

  const settings = content.settings;
  const sectionOrder: Prisma.InputJsonValue = JSON.parse(
    JSON.stringify(settings.sectionOrder)
  );
  const hiddenSections: Prisma.InputJsonValue = JSON.parse(
    JSON.stringify(settings.hiddenSections)
  );
  const customSections: Prisma.InputJsonValue = JSON.parse(
    JSON.stringify(settings.customSections)
  );
  const projectLocations: Prisma.InputJsonValue = JSON.parse(
    JSON.stringify(settings.projectLocations)
  );
  const siteCopy: Prisma.InputJsonValue = JSON.parse(
    JSON.stringify(settings.siteCopy)
  );
  await transaction.portfolioSettings.create({
    data: {
      siteId: 1,
      headerTemplate: settings.headerTemplate,
      sectionOrder,
      hiddenSections,
      customSections,
      projectLocations,
      siteCopy,
    },
  });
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

export async function savePortfolioData(
  content: PortfolioData,
  expectedVersion: number | null
) {
  const normalizedContent = addContentDefaults(content);
  const updatedAt = new Date().toISOString();
  const db = getDatabase();
  try {
    return await db.$transaction(async (transaction) => {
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

      await replacePortfolioRows(transaction, normalizedContent);
      return { content: normalizedContent, version: nextVersion };
    });
  } catch (error) {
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
