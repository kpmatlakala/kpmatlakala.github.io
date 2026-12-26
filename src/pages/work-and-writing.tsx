"use client";

import { useEffect, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { ArrowLeft, BookOpen, FolderKanban } from "lucide-react";

import { ProjectCard } from "@/components/ui/ProjectCard";
import IframeProjectCard from "@/components/ui/IFrameProjectCard";
import { usePortfolioData } from "@/lib/portfolio-context";
import type { GetServerSideProps } from "next";
import type { Article } from "@/lib/articles";
import type { PortfolioData } from "@/lib/portfolio-data";

interface WorkAndWritingPageProps {
  portfolioData: PortfolioData;
  articles: Article[];
}

export default function WorkAndWritingPage({
  articles,
}: WorkAndWritingPageProps) {
  const portfolioData = usePortfolioData();
  const pageCopy = portfolioData.settings.siteCopy.workAndWriting;
  const [mainPortfolioUrl, setMainPortfolioUrl] = useState(
    process.env.NODE_ENV === "development"
      ? "http://localhost:3000"
      : "https://kpmatlakala.co.za/"
  );

  useEffect(() => {
    const isLocalBlog =
      window.location.hostname === "blogs.localhost" ||
      window.location.hostname === "blogs.127.0.0.1" ||
      window.location.hostname === "blogs.localhost.";

    if (isLocalBlog) {
      const port = window.location.port ? `:${window.location.port}` : "";
      setMainPortfolioUrl(`http://localhost${port}`);
    }
  }, []);

  const visibleProjects = portfolioData.projects.filter(
    (project) => project.visible !== false
  );
  const sortedProjects = [...visibleProjects].sort((a, b) => {
    if (a.featured && !b.featured) return -1;
    if (!a.featured && b.featured) return 1;
    return parseInt(b.year) - parseInt(a.year);
  });
  const iframeProject = sortedProjects.find((project) => project.id === 4);
  const regularProjects = sortedProjects.filter(
    (project) => project.id !== 4
  );

  return (
    <>
      <Head>
        <title>{pageCopy.eyebrow} | {portfolioData.profile.name}</title>
        <meta name="description" content={pageCopy.metaDescription} />
      </Head>

      <main className="min-h-screen bg-background text-foreground">
        <header className="border-b border-border/20 bg-background/90 backdrop-blur-md">
          <div className="container mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
            <Link
              href={mainPortfolioUrl}
              className="font-audiowide text-2xl text-primary"
              aria-label={`Go to ${pageCopy.portfolioNavLabel}`}
            >
              {portfolioData.settings.siteCopy.header.logoText}
            </Link>
            <nav
              aria-label={pageCopy.eyebrow}
              className="flex items-center gap-4 text-sm"
            >
              {portfolioData.settings.projectLocations.blogs &&
                visibleProjects.length > 0 && (
                <a
                  href="#projects"
                  className="hidden hover:text-primary sm:inline"
                >
                  {pageCopy.projectsNavLabel}
                </a>
              )}
              <a
                href="#articles"
                className="hidden hover:text-primary sm:inline"
              >
                {pageCopy.articlesNavLabel}
              </a>
              <Link
                href={mainPortfolioUrl}
                className="flex items-center gap-2 rounded-md border border-border px-3 py-2 hover:bg-accent"
              >
                <ArrowLeft className="h-4 w-4" />
                {pageCopy.portfolioNavLabel}
              </Link>
            </nav>
          </div>
        </header>

        <section className="px-6 py-16 md:py-24">
          <div className="container mx-auto max-w-7xl">
            <div className="mb-14 max-w-3xl">
              <p className="mb-3 text-sm font-medium uppercase tracking-[0.2em] text-muted-foreground">
                {pageCopy.eyebrow}
              </p>
              <h1 className="font-audiowide text-4xl leading-tight md:text-6xl">
                {pageCopy.heading}
              </h1>
              <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
                {pageCopy.introduction}
              </p>
            </div>

            {portfolioData.settings.projectLocations.blogs &&
              visibleProjects.length > 0 && (
              <section id="projects" className="scroll-mt-24">
                <div className="mb-8 flex items-center gap-3">
                  <FolderKanban className="h-6 w-6" />
                  <h2 className="text-3xl font-bold">
                    {pageCopy.projectsHeading}
                  </h2>
                </div>

                {iframeProject && (
                  <div className="mb-8">
                    <IframeProjectCard project={iframeProject} />
                  </div>
                )}

                <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                  {regularProjects.map((project) => (
                    <ProjectCard key={project.id} project={project} />
                  ))}
                </div>
              </section>
            )}

            <section id="articles" className="scroll-mt-24 pt-16 md:pt-24">
              <div className="mb-8 flex items-center gap-3">
                <BookOpen className="h-6 w-6" />
                <h2 className="text-3xl font-bold">
                  {pageCopy.articlesHeading}
                </h2>
              </div>

              {articles.length > 0 ? (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {articles.map((article) => (
                    <article
                      key={article.id}
                      className="rounded-xl border border-border bg-card p-6"
                    >
                      <p className="mb-2 text-sm text-muted-foreground">
                        {article.publishedAt?.slice(0, 10) ?? ""}
                      </p>
                      <h3 className="text-xl font-semibold">{article.title}</h3>
                      <p className="mt-3 text-muted-foreground">
                        {article.excerpt}
                      </p>
                      <Link
                        href={`/articles/${article.slug}`}
                        className="mt-5 inline-block font-medium hover:underline"
                      >
                        {pageCopy.readArticleLabel}
                      </Link>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-border bg-card px-6 py-10 text-center">
                  <p className="text-xl font-medium">
                    {pageCopy.emptyArticlesHeading}
                  </p>
                  <p className="mt-2 text-muted-foreground">
                    {pageCopy.emptyArticlesBody}
                  </p>
                </div>
              )}
            </section>
          </div>
        </section>
      </main>
    </>
  );
}

export const getServerSideProps: GetServerSideProps<
  WorkAndWritingPageProps
> = async () => {
  const { getPortfolioData, getPublishedArticles } = await import(
    "@/lib/content-store"
  );
  const { getPublicPortfolioData } = await import("@/lib/public-portfolio");
  const [portfolioData, articles] = await Promise.all([
    getPortfolioData(),
    getPublishedArticles(),
  ]);

  return { props: { portfolioData: getPublicPortfolioData(portfolioData), articles } };
};
