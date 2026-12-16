import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";

import { PORTFOLIO_DATA } from "@/lib/constants";
import type { Article, ArticleStatus } from "@/lib/articles";
import type { PortfolioData } from "@/lib/portfolio-data";
import { isPortfolioData } from "@/lib/portfolio-validation";

const dataDirectory = path.join(process.cwd(), ".local-data");
const portfolioFile = path.join(dataDirectory, "portfolio.json");
const articlesFile = path.join(dataDirectory, "articles.json");
let articleWrites = Promise.resolve();

async function readJsonFile<T>(filePath: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await readFile(filePath, "utf8")) as T;
  } catch (error) {
    if (
      error !== null &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "ENOENT"
    ) {
      return fallback;
    }
    throw error;
  }
}

async function writeJsonFile(filePath: string, value: unknown) {
  await mkdir(dataDirectory, { recursive: true });
  const temporaryFile = `${filePath}.${randomUUID()}.tmp`;

  try {
    await writeFile(temporaryFile, `${JSON.stringify(value, null, 2)}\n`, "utf8");
    await rename(temporaryFile, filePath);
  } catch (error) {
    await rm(temporaryFile, { force: true });
    throw error;
  }
}

function withArticleWrite<T>(operation: () => Promise<T>): Promise<T> {
  const result = articleWrites.then(operation);
  articleWrites = result.then(
    () => undefined,
    () => undefined
  );
  return result;
}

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

export async function getPortfolioData(): Promise<PortfolioData> {
  const content = await readJsonFile<unknown>(portfolioFile, PORTFOLIO_DATA);
  if (!isPortfolioData(content)) {
    throw new Error("Stored portfolio content has an invalid shape");
  }
  return addContentDefaults(content);
}

export async function savePortfolioData(content: PortfolioData) {
  const normalizedContent = addContentDefaults(content);
  await writeJsonFile(portfolioFile, normalizedContent);
  return normalizedContent;
}

export async function getPublishedArticles(): Promise<Article[]> {
  const articles = await readJsonFile<Article[]>(articlesFile, []);
  return articles
    .filter((article) => article.status === "published")
    .sort(
      (first, second) =>
        new Date(second.publishedAt ?? 0).getTime() -
        new Date(first.publishedAt ?? 0).getTime()
    );
}

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  const articles = await readJsonFile<Article[]>(articlesFile, []);
  return (
    articles.find(
      (article) => article.slug === slug && article.status === "published"
    ) ?? null
  );
}

export async function getAllArticles(): Promise<Article[]> {
  return sortByUpdatedAt(await readJsonFile<Article[]>(articlesFile, []));
}

export function saveArticle(article: {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  status: ArticleStatus;
}): Promise<boolean> {
  return withArticleWrite(async () => {
    const articles = await readJsonFile<Article[]>(articlesFile, []);
    if (
      articles.some(
        (existing) =>
          existing.slug === article.slug && existing.id !== article.id
      )
    ) {
      return false;
    }

    const existing = articles.find((entry) => entry.id === article.id);
    const now = new Date().toISOString();
    const savedArticle: Article = {
      ...article,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
      publishedAt:
        article.status === "published"
          ? existing?.publishedAt ?? now
          : null,
    };
    const updatedArticles = [
      savedArticle,
      ...articles.filter((entry) => entry.id !== article.id),
    ];

    await writeJsonFile(articlesFile, updatedArticles);
    return true;
  });
}

export function deleteArticle(id: string): Promise<void> {
  return withArticleWrite(async () => {
    const articles = await readJsonFile<Article[]>(articlesFile, []);
    await writeJsonFile(
      articlesFile,
      articles.filter((article) => article.id !== id)
    );
  });
}
