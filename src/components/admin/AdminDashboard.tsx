"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { signOut } from "next-auth/react";
import Head from "next/head";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  Check,
  Circle,
  Clock3,
  FileText,
  Globe2,
  LayoutDashboard,
  LogOut,
  Pencil,
  Plus,
  Save,
  Search,
  X,
  Trash2,
} from "lucide-react";
import type { Article, ArticleStatus } from "@/lib/articles";
import type { PortfolioData } from "@/lib/portfolio-data";
import { isPortfolioData } from "@/lib/portfolio-validation";
import { PortfolioContentEditor } from "@/components/admin/PortfolioContentEditor";

interface AdminDashboardProps {
  portfolioData: PortfolioData;
  portfolioVersion: number | null;
  articles: Article[];
  adminName: string;
}

interface ArticleFormState {
  id?: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  status: ArticleStatus;
}

const EMPTY_ARTICLE: ArticleFormState = {
  slug: "",
  title: "",
  excerpt: "",
  body: "",
  status: "draft",
};

async function readApiError(response: Response) {
  const result = (await response.json().catch(() => ({}))) as {
    error?: string;
  };
  return result.error ?? `Request failed (${response.status})`;
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

type ContentPathPart = string | number;

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function setValueAtPath(
  current: unknown,
  path: ContentPathPart[],
  nextValue: unknown
): unknown {
  if (path.length === 0) {
    return nextValue;
  }

  const [segment, ...remainingPath] = path;
  if (typeof segment === "number") {
    const updated: unknown[] = Array.isArray(current) ? [...current] : [];
    updated[segment] = setValueAtPath(
      updated[segment],
      remainingPath,
      nextValue
    );
    return updated;
  }
  if (typeof segment === "string") {
    return {
      ...(isRecord(current) ? current : {}),
      [segment]: setValueAtPath(
        isRecord(current) ? current[segment] : undefined,
        remainingPath,
        nextValue
      ),
    };
  }
  return current;
}

export function AdminDashboard({
  portfolioData,
  portfolioVersion,
  articles,
  adminName,
}: AdminDashboardProps) {
  const [siteContent, setSiteContent] = useState(portfolioData);
  const [contentVersion, setContentVersion] = useState(portfolioVersion);
  const [contentJson, setContentJson] = useState(
    JSON.stringify(portfolioData, null, 2)
  );
  const [articleList, setArticleList] = useState(articles);
  const [articleForm, setArticleForm] =
    useState<ArticleFormState>(EMPTY_ARTICLE);
  const [activeTab, setActiveTab] = useState<"site" | "articles">("site");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [isSavingContent, setIsSavingContent] = useState(false);
  const [isSavingArticle, setIsSavingArticle] = useState(false);
  const [savedContentJson, setSavedContentJson] = useState(
    JSON.stringify(portfolioData)
  );
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [articleSearch, setArticleSearch] = useState("");
  const [articleFilter, setArticleFilter] = useState<
    "all" | "published" | "draft"
  >("all");

  const hasUnsavedContent = contentJson !== savedContentJson;

  const discardContentChanges = () => {
    if (
      hasUnsavedContent &&
      !window.confirm("Discard all unsaved website content changes?")
    ) {
      return;
    }
    setContentJson(savedContentJson);
    try {
      setSiteContent(JSON.parse(savedContentJson) as PortfolioData);
    } catch {
      setError("Could not restore the last saved website content.");
    }
  };

  useEffect(() => {
    if (!notice) {
      return;
    }
    const timeout = window.setTimeout(() => setNotice(""), 4000);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  useEffect(() => {
    if (!hasUnsavedContent) {
      return;
    }

    const warnBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", warnBeforeUnload);
    return () => window.removeEventListener("beforeunload", warnBeforeUnload);
  }, [hasUnsavedContent]);

  const updateContentValue = (
    path: ContentPathPart[],
    value: unknown
  ) => {
    let currentContent: unknown;
    try {
      currentContent = JSON.parse(contentJson);
    } catch {
      setError("Fix invalid JSON before editing website content.");
      return;
    }
    if (!isPortfolioData(currentContent)) {
      setError("Fix invalid website content before editing fields.");
      return;
    }

    const updatedContent = setValueAtPath(currentContent, path, value);
    if (!isPortfolioData(updatedContent)) {
      setError("This change would make the website content invalid.");
      return;
    }
    setSiteContent(updatedContent);
    setContentJson(JSON.stringify(updatedContent, null, 2));
  };

  const saveContent = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice("");
    setError("");

    let content: unknown;
    try {
      content = JSON.parse(contentJson);
    } catch {
      setError("Site content must be valid JSON.");
      return;
    }

    setIsSavingContent(true);
    try {
      const response = await fetch("/api/admin/site-content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, version: contentVersion }),
      });
      if (!response.ok) {
        throw new Error(await readApiError(response));
      }
      const result = (await response.json()) as {
        content: PortfolioData;
        version: number;
      };
      setContentVersion(result.version);
      setSiteContent(result.content);
      const normalizedJson = JSON.stringify(result.content, null, 2);
      setContentJson(normalizedJson);
      setSavedContentJson(normalizedJson);
      setSavedAt(new Date());
      setNotice("Website content saved.");
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : "Unable to save content."
      );
    } finally {
      setIsSavingContent(false);
    }
  };

  const saveArticle = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice("");
    setError("");
    setIsSavingArticle(true);

    try {
      const response = await fetch("/api/admin/articles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(articleForm),
      });
      if (!response.ok) {
        throw new Error(await readApiError(response));
      }
      const result = (await response.json()) as { article: Article };
      setArticleList((current) => [
        result.article,
        ...current.filter((article) => article.id !== result.article.id),
      ]);
      setArticleForm(EMPTY_ARTICLE);
      setNotice(
        result.article.status === "published"
          ? "Article published."
          : "Draft saved."
      );
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : "Unable to save article."
      );
    } finally {
      setIsSavingArticle(false);
    }
  };

  const deleteArticle = async (article: Article) => {
    if (!window.confirm(`Delete "${article.title}"? This cannot be undone.`)) {
      return;
    }
    setNotice("");
    setError("");

    try {
      const response = await fetch(
        `/api/admin/articles/${encodeURIComponent(article.id)}`,
        { method: "DELETE" }
      );
      if (!response.ok) {
        throw new Error(await readApiError(response));
      }
      setArticleList((current) =>
        current.filter((entry) => entry.id !== article.id)
      );
      if (articleForm.id === article.id) {
        setArticleForm(EMPTY_ARTICLE);
      }
      setNotice("Article deleted.");
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Unable to delete article."
      );
    }
  };

  const editArticle = (article: Article) => {
    setArticleForm({
      id: article.id,
      slug: article.slug,
      title: article.title,
      excerpt: article.excerpt,
      body: article.body,
      status: article.status,
    });
    setActiveTab("articles");
    setNotice("");
    setError("");
  };

  const updateTitle = (title: string) => {
    setArticleForm((current) => ({
      ...current,
      title,
      slug: current.id ? current.slug : slugify(title),
    }));
  };

  const fieldClass =
    "mt-2 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-foreground outline-none transition focus:border-foreground focus:ring-2 focus:ring-foreground/10";
  const activeTabTitle =
    activeTab === "site" ? "Website content" : "Articles";
  const publishedCount = articleList.filter(
    (article) => article.status === "published"
  ).length;
  const draftCount = articleList.length - publishedCount;
  const filteredArticles = useMemo(() => {
    const query = articleSearch.trim().toLowerCase();
    return articleList.filter((article) => {
      const matchesStatus =
        articleFilter === "all" || article.status === articleFilter;
      const matchesSearch =
        !query ||
        article.title.toLowerCase().includes(query) ||
        article.slug.toLowerCase().includes(query) ||
        article.excerpt.toLowerCase().includes(query);
      return matchesStatus && matchesSearch;
    });
  }, [articleFilter, articleList, articleSearch]);

  return (
    <>
      <Head>
        <title>{activeTabTitle} | Portfolio Admin</title>
      </Head>
      <main className="min-h-screen bg-muted/40 text-foreground">
        <div className="min-h-screen lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
          <aside className="border-b border-border bg-card lg:border-b-0 lg:border-r">
            <div className="flex min-h-16 items-center gap-3 border-b border-border px-5 py-4 lg:px-7">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-foreground text-background">
                <LayoutDashboard className="h-5 w-5" />
              </span>
              <div>
                <p className="font-semibold leading-tight">Studio</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Portfolio workspace
                </p>
              </div>
            </div>

            <div className="flex gap-2 overflow-x-auto p-3 lg:block lg:space-y-1 lg:px-4 lg:py-7">
              <p className="hidden px-3 pb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground lg:block">
                Manage
              </p>
              <button
                type="button"
                onClick={() => setActiveTab("site")}
                aria-pressed={activeTab === "site"}
                className={`flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition lg:w-full ${
                  activeTab === "site"
                    ? "bg-accent text-foreground"
                    : "text-muted-foreground hover:bg-accent/70 hover:text-foreground"
                }`}
              >
                <Globe2 className="h-4 w-4" />
                Website content
                {activeTab === "site" && (
                  <span className="ml-auto hidden h-1.5 w-1.5 rounded-full bg-foreground lg:block" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("articles")}
                aria-pressed={activeTab === "articles"}
                className={`flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition lg:w-full ${
                  activeTab === "articles"
                    ? "bg-accent text-foreground"
                    : "text-muted-foreground hover:bg-accent/70 hover:text-foreground"
                }`}
              >
                <FileText className="h-4 w-4" />
                Articles
                <span className="ml-auto rounded-full bg-background px-2 py-0.5 text-xs text-muted-foreground">
                  {articleList.length}
                </span>
              </button>
            </div>

            <div className="hidden px-5 lg:block lg:px-6">
              <div className="rounded-xl border border-border bg-background p-4">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-foreground/30" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-foreground" />
                  </span>
                  Workspace ready
                </div>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  Your portfolio content and writing are managed here.
                </p>
              </div>
            </div>

            <div className="mt-auto hidden border-t border-border p-4 lg:block">
              <div className="flex items-center gap-3 rounded-lg px-2 py-2">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold">
                  {(adminName.trim().charAt(0) || "A").toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{adminName}</p>
                  <p className="text-xs text-muted-foreground">Administrator</p>
                </div>
                <button
                  type="button"
                  onClick={() => signOut()}
                  aria-label="Sign out"
                  title="Sign out"
                  className="rounded-md p-2 text-muted-foreground transition hover:bg-accent hover:text-foreground"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            </div>
          </aside>

          <div className="min-w-0">
            <header className="border-b border-border bg-card/80">
              <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:px-10">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-muted-foreground">
                    Portfolio / {activeTabTitle}
                  </p>
                  <h1 className="mt-1 truncate text-xl font-semibold tracking-tight sm:text-2xl">
                    {activeTab === "site"
                      ? "Manage your website"
                      : "Your articles"}
                  </h1>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {activeTab === "site" && (
                    <span
                      className={`hidden items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium sm:flex ${
                        hasUnsavedContent
                          ? "border-foreground/20 bg-foreground text-background"
                          : "border-border bg-background text-muted-foreground"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          hasUnsavedContent ? "bg-background" : "bg-foreground"
                        }`}
                      />
                      {hasUnsavedContent ? "Unsaved changes" : "All changes saved"}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => signOut()}
                    className="rounded-lg border border-border px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-accent hover:text-foreground lg:hidden"
                  >
                    Sign out
                  </button>
                </div>
              </div>
            </header>

            <div className="mx-auto max-w-[1500px] px-5 py-6 sm:px-8 sm:py-8 lg:px-10 lg:py-10">
              <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                <div>
                  <p className="text-sm text-muted-foreground">
                    Welcome back, {adminName}.
                  </p>
                  <h2 className="mt-1 text-2xl font-semibold tracking-tight">
                    {activeTab === "site"
                      ? "Let’s keep your portfolio current."
                      : "Write and manage your stories."}
                  </h2>
                </div>
                <a
                  href="https://kpmatlakala.co.za"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-fit items-center gap-2 rounded-lg border border-border bg-card px-3.5 py-2.5 text-sm font-medium transition hover:bg-accent"
                >
                  View public site
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>

              {notice && (
                <div
                  role="status"
                  className="fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 text-sm shadow-xl"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-foreground text-background">
                    <Check className="h-4 w-4" />
                  </span>
                  <span className="flex-1">{notice}</span>
                  <button
                    type="button"
                    onClick={() => setNotice("")}
                    aria-label="Dismiss notification"
                    className="rounded-md p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}
              {error && (
                <p
                  role="alert"
                  className="mb-5 rounded-lg border border-destructive/50 bg-card px-4 py-3 text-sm text-destructive"
                >
                  {error}
                </p>
              )}

              {activeTab === "site" ? (
                <>
                  <section
                    aria-label="Portfolio overview"
                    className="mb-6 grid gap-4 sm:grid-cols-3"
                  >
                    {[
                      {
                        label: "Projects",
                        value: siteContent.projects.length,
                        icon: BriefcaseBusiness,
                        detail: `${siteContent.projects.filter((project) => project.visible !== false).length} visible`,
                      },
                      {
                        label: "Experience",
                        value: siteContent.experience.length,
                        icon: LayoutDashboard,
                        detail: "Career timeline",
                      },
                      {
                        label: "Published articles",
                        value: publishedCount,
                        icon: FileText,
                        detail: `${draftCount} drafts`,
                      },
                    ].map(({ label, value, detail, icon: Icon }) => (
                      <div
                        key={label}
                        className="rounded-xl border border-border bg-card p-4 sm:p-5"
                      >
                        <div className="flex items-center justify-between">
                          <p className="text-sm text-muted-foreground">
                            {label}
                          </p>
                          <Icon className="h-4 w-4 text-muted-foreground" />
                        </div>
                        <p className="mt-3 text-2xl font-semibold tracking-tight">
                          {value}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
                      </div>
                    ))}
                  </section>

                  <form onSubmit={saveContent} className="space-y-5">
                    <details open className="overflow-hidden rounded-xl border border-border bg-card">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 transition hover:bg-accent/30 sm:px-6 [&::-webkit-details-marker]:hidden">
                        <span className="min-w-0">
                          <span className="block font-semibold">
                            Full content document
                          </span>
                          <span className="mt-1 block text-sm text-muted-foreground">
                            Customize every website section using guided fields.
                            Choose a section to open its editor.
                          </span>
                        </span>
                        <span className="shrink-0 rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-muted-foreground">
                          Visual editor
                        </span>
                      </summary>
                      <div className="border-t border-border p-5 sm:p-6">
                        <PortfolioContentEditor
                          content={siteContent}
                          onChange={updateContentValue}
                        />
                      </div>
                    </details>

                    <details className="overflow-hidden rounded-xl border border-border bg-card">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 transition hover:bg-accent/30 sm:px-6 [&::-webkit-details-marker]:hidden">
                        <span className="text-sm font-semibold">
                          Advanced: raw JSON editor
                        </span>
                        <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-muted-foreground">
                          Advanced
                        </span>
                      </summary>
                      <div className="border-t border-border p-5 sm:p-6">
                        <p className="mb-3 text-sm text-muted-foreground">
                          Use this as an escape hatch. The server validates
                          the document when you save.
                        </p>
                        <label htmlFor="portfolio-json" className="sr-only">
                          Portfolio content JSON
                        </label>
                        <textarea
                          id="portfolio-json"
                          value={contentJson}
                          onChange={(event) =>
                            setContentJson(event.target.value)
                          }
                          spellCheck={false}
                          className="min-h-[50vh] w-full rounded-lg border border-border bg-background p-4 font-mono text-xs leading-relaxed text-foreground outline-none focus:ring-2 focus:ring-foreground/10 sm:text-sm"
                        />
                      </div>
                    </details>

                    <div className="sticky bottom-4 z-30 flex items-center justify-between gap-3 rounded-xl border border-border bg-card/95 px-3 py-3 shadow-xl backdrop-blur sm:px-4">
                      <div className="hidden items-center gap-2 text-xs text-muted-foreground sm:flex">
                        {hasUnsavedContent ? (
                          <>
                            <span className="h-2 w-2 rounded-full bg-foreground" />
                            Unsaved website changes
                          </>
                        ) : (
                          <>
                            <Clock3 className="h-3.5 w-3.5" />
                            {savedAt
                              ? `Saved ${savedAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
                              : "All changes saved"}
                          </>
                        )}
                      </div>
                      {hasUnsavedContent && (
                        <button
                          type="button"
                          onClick={discardContentChanges}
                          className="ml-auto rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-muted-foreground transition hover:bg-accent hover:text-foreground sm:ml-0"
                        >
                          Discard
                        </button>
                      )}
                      <button
                        type="submit"
                        disabled={isSavingContent || !hasUnsavedContent}
                        className="ml-auto inline-flex items-center gap-2 rounded-lg bg-foreground px-5 py-3 text-sm font-semibold text-background shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Save className="h-4 w-4" />
                        {isSavingContent
                          ? "Saving changes…"
                          : hasUnsavedContent
                            ? "Save changes"
                            : "Saved"}
                      </button>
                    </div>
                  </form>
                </>
              ) : (
                <>
                  <section
                    aria-label="Article overview"
                    className="mb-6 grid gap-4 sm:grid-cols-3"
                  >
                    {[
                      { label: "All articles", value: articleList.length },
                      { label: "Published", value: publishedCount },
                      { label: "Drafts", value: draftCount },
                    ].map(({ label, value }) => (
                      <div
                        key={label}
                        className="rounded-xl border border-border bg-card p-4 sm:p-5"
                      >
                        <p className="text-sm text-muted-foreground">{label}</p>
                        <p className="mt-3 text-2xl font-semibold tracking-tight">
                          {value}
                        </p>
                      </div>
                    ))}
                  </section>

                  <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.1fr)_minmax(340px,0.9fr)]">
                    <section className="overflow-hidden rounded-xl border border-border bg-card">
                      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4 sm:px-6">
                        <div>
                          <h3 className="font-semibold">
                            {articleForm.id ? "Edit article" : "Article editor"}
                          </h3>
                          <p className="mt-0.5 text-sm text-muted-foreground">
                            {articleForm.id
                              ? "Update your article details and status."
                              : "Create a draft or publish a new article."}
                          </p>
                        </div>
                        {articleForm.id && (
                          <button
                            type="button"
                            onClick={() => setArticleForm(EMPTY_ARTICLE)}
                            className="rounded-lg border border-border px-3 py-2 text-sm font-medium transition hover:bg-accent"
                          >
                            New article
                          </button>
                        )}
                      </div>
                      <form onSubmit={saveArticle} className="space-y-4 p-5 sm:p-6">
                        <label className="block text-sm font-medium">
                          Title
                          <input
                            required
                            maxLength={180}
                            placeholder="Give your article a clear title"
                            value={articleForm.title}
                            onChange={(event) => updateTitle(event.target.value)}
                            className={fieldClass}
                          />
                        </label>
                        <label className="block text-sm font-medium">
                          URL slug
                          <input
                            required
                            pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                            maxLength={120}
                            value={articleForm.slug}
                            onChange={(event) =>
                              setArticleForm((current) => ({
                                ...current,
                                slug: event.target.value,
                              }))
                            }
                            className={`${fieldClass} font-mono text-sm`}
                          />
                          <span className="mt-1.5 block text-xs text-muted-foreground">
                            /articles/{articleForm.slug || "your-article-slug"}
                          </span>
                        </label>
                        <label className="block text-sm font-medium">
                          Summary
                          <textarea
                            maxLength={500}
                            rows={3}
                            placeholder="A short introduction for your readers"
                            value={articleForm.excerpt}
                            onChange={(event) =>
                              setArticleForm((current) => ({
                                ...current,
                                excerpt: event.target.value,
                              }))
                            }
                            className={fieldClass}
                          />
                        </label>
                        <label className="block text-sm font-medium">
                          Article body
                          <textarea
                            required
                            rows={12}
                            placeholder="Start writing your article…"
                            value={articleForm.body}
                            onChange={(event) =>
                              setArticleForm((current) => ({
                                ...current,
                                body: event.target.value,
                              }))
                            }
                            className={`${fieldClass} leading-relaxed`}
                          />
                        </label>
                        <div className="flex flex-col gap-4 border-t border-border pt-4 sm:flex-row sm:items-end sm:justify-between">
                          <label className="block text-sm font-medium sm:w-44">
                            Publishing status
                            <select
                              value={articleForm.status}
                              onChange={(event) =>
                                setArticleForm((current) => ({
                                  ...current,
                                  status:
                                    event.target.value === "published"
                                      ? "published"
                                      : "draft",
                                }))
                              }
                              className={fieldClass}
                            >
                              <option value="draft">Draft</option>
                              <option value="published">Published</option>
                            </select>
                          </label>
                          <div className="flex flex-wrap justify-end gap-2">
                            {articleForm.id && (
                              <button
                                type="button"
                                onClick={() => setArticleForm(EMPTY_ARTICLE)}
                                className="rounded-lg border border-border px-4 py-2.5 text-sm font-medium transition hover:bg-accent"
                              >
                                Cancel
                              </button>
                            )}
                            <button
                              type="submit"
                              disabled={isSavingArticle}
                              className="inline-flex items-center gap-2 rounded-lg bg-foreground px-4 py-2.5 text-sm font-semibold text-background transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              <Save className="h-4 w-4" />
                              {isSavingArticle
                                ? "Saving…"
                                : articleForm.status === "published"
                                  ? "Publish article"
                                  : "Save draft"}
                            </button>
                          </div>
                        </div>
                      </form>
                    </section>

                    <section className="overflow-hidden rounded-xl border border-border bg-card">
                      <div className="border-b border-border px-5 py-4 sm:px-6">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <h3 className="font-semibold">Article library</h3>
                            <p className="mt-0.5 text-sm text-muted-foreground">
                              {filteredArticles.length}{" "}
                              {filteredArticles.length === 1 ? "article" : "articles"}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setArticleForm(EMPTY_ARTICLE);
                              setNotice("");
                              setError("");
                            }}
                            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm font-medium transition hover:bg-accent"
                          >
                            <Plus className="h-4 w-4" />
                            New
                          </button>
                        </div>
                        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                          <label className="relative flex-1">
                            <span className="sr-only">Search articles</span>
                            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <input
                              type="search"
                              value={articleSearch}
                              onChange={(event) => setArticleSearch(event.target.value)}
                              placeholder="Search title or slug"
                              className="h-10 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-sm outline-none transition focus:border-foreground focus:ring-2 focus:ring-foreground/10"
                            />
                          </label>
                          <select
                            value={articleFilter}
                            onChange={(event) =>
                              setArticleFilter(
                                event.target.value as "all" | "published" | "draft"
                              )
                            }
                            aria-label="Filter articles"
                            className="h-10 rounded-lg border border-border bg-background px-3 text-sm outline-none transition focus:border-foreground"
                          >
                            <option value="all">All statuses</option>
                            <option value="published">Published</option>
                            <option value="draft">Draft</option>
                          </select>
                        </div>
                      </div>
                      {filteredArticles.length === 0 ? (
                        <div className="px-6 py-12 text-center">
                          <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-accent">
                            <FileText className="h-5 w-5 text-muted-foreground" />
                          </span>
                          <p className="mt-4 font-medium">
                            {articleList.length === 0
                              ? "No articles yet"
                              : "No matching articles"}
                          </p>
                          <p className="mx-auto mt-1 max-w-xs text-sm text-muted-foreground">
                            {articleList.length === 0
                              ? "Your writing will appear here. Create your first article to get started."
                              : "Try a different search or status filter."}
                          </p>
                        </div>
                      ) : (
                        <div className="divide-y divide-border">
                          {filteredArticles.map((article) => (
                            <article
                              key={article.id}
                              className={`p-5 transition sm:px-6 ${
                                articleForm.id === article.id
                                  ? "bg-accent/50"
                                  : "hover:bg-accent/30"
                              }`}
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <h4 className="truncate font-medium">
                                      {article.title}
                                    </h4>
                                    <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-[11px] font-medium capitalize text-muted-foreground">
                                      <Circle
                                        className={`h-1.5 w-1.5 fill-current ${
                                          article.status === "published"
                                            ? "text-foreground"
                                            : "text-muted-foreground/50"
                                        }`}
                                      />
                                      {article.status}
                                    </span>
                                  </div>
                                  <p className="mt-1 truncate text-xs text-muted-foreground">
                                    /articles/{article.slug}
                                  </p>
                                  {article.excerpt && (
                                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                                      {article.excerpt}
                                    </p>
                                  )}
                                  <p className="mt-3 text-xs text-muted-foreground">
                                    Updated{" "}
                                    {new Date(
                                      article.updatedAt
                                    ).toLocaleDateString()}
                                  </p>
                                </div>
                                <div className="flex shrink-0 items-center gap-1">
                                  {article.status === "published" && (
                                    <a
                                      href={`https://blogs.kpmatlakala.co.za/articles/${encodeURIComponent(article.slug)}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      aria-label={`View ${article.title}`}
                                      title="View article"
                                      className="rounded-md p-2 text-muted-foreground transition hover:bg-accent hover:text-foreground"
                                    >
                                      <ArrowUpRight className="h-4 w-4" />
                                    </a>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => editArticle(article)}
                                    aria-label={`Edit ${article.title}`}
                                    title="Edit article"
                                    className="rounded-md p-2 text-muted-foreground transition hover:bg-accent hover:text-foreground"
                                  >
                                    <Pencil className="h-4 w-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => deleteArticle(article)}
                                    aria-label={`Delete ${article.title}`}
                                    title="Delete article"
                                    className="rounded-md p-2 text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                </div>
                              </div>
                            </article>
                          ))}
                        </div>
                      )}
                    </section>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
