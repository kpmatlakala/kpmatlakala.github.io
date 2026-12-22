import { PORTFOLIO_DATA } from "@/lib/constants";
import type { Article } from "@/lib/articles";
import type { Prisma } from "@/generated/prisma/client";
import { getDatabase } from "@/lib/database";
import type { PortfolioData } from "@/lib/portfolio-data";
import { isPortfolioData } from "@/lib/portfolio-validation";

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

export async function getPortfolioData(): Promise<PortfolioData> {
  const portfolio = await getDatabase().portfolioSiteContent.findUnique({
    where: { id: 1 },
  });
  let content: unknown = PORTFOLIO_DATA;
  if (portfolio) {
    content = portfolio.content;
  }
  if (!isPortfolioData(content)) {
    throw new Error("Stored portfolio content has an invalid shape");
  }
  return addContentDefaults(content);
}

export async function savePortfolioData(content: PortfolioData) {
  const normalizedContent = addContentDefaults(content);
  const serializedContent: Prisma.InputJsonValue = JSON.parse(
    JSON.stringify(normalizedContent)
  );
  const updatedAt = new Date().toISOString();
  await getDatabase().portfolioSiteContent.upsert({
    where: { id: 1 },
    create: { id: 1, content: serializedContent, updatedAt },
    update: { content: serializedContent, updatedAt },
  });
  return normalizedContent;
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

export async function saveArticle(article: ArticleInput): Promise<boolean> {
  const prisma = getDatabase();
  const existing = await prisma.portfolioArticle.findUnique({
    where: { id: article.id },
  });
  const slugOwner = await prisma.portfolioArticle.findUnique({
    where: { slug: article.slug },
  });
  if (slugOwner && slugOwner.id !== article.id) {
    return false;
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
    await prisma.portfolioArticle.upsert({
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
  } catch (error) {
    if (isUniqueViolation(error)) {
      return false;
    }
    throw error;
  }

  return true;
}

export async function deleteArticle(id: string): Promise<void> {
  await getDatabase().portfolioArticle.deleteMany({ where: { id } });
}
