import Head from "next/head";
import Link from "next/link";
import type { GetServerSideProps } from "next";
import type { Article } from "@/lib/articles";
import type { PortfolioData } from "@/lib/portfolio-data";
import { usePortfolioData } from "@/lib/portfolio-context";

interface ArticlePageProps {
  article: Article;
  portfolioData: PortfolioData;
}

export default function ArticlePage({ article }: ArticlePageProps) {
  const { profile, settings } = usePortfolioData();
  const workAndWritingCopy = settings.siteCopy.workAndWriting;

  return (
    <>
      <Head>
        <title>{article.title} | {profile.name}</title>
        <meta name="description" content={article.excerpt} />
      </Head>
      <main className="min-h-screen bg-background px-6 py-12 text-foreground">
        <article className="container mx-auto max-w-3xl">
          <Link href="/" className="text-sm text-muted-foreground hover:underline">
            {workAndWritingCopy.backToWorkLabel}
          </Link>
          <header className="py-12">
            <p className="text-sm text-muted-foreground">
              {article.publishedAt?.slice(0, 10) ?? ""}
            </p>
            <h1 className="mt-4 text-4xl font-bold leading-tight md:text-5xl">
              {article.title}
            </h1>
            {article.excerpt && (
              <p className="mt-6 text-xl text-muted-foreground">
                {article.excerpt}
              </p>
            )}
          </header>
          <div className="space-y-5 leading-8">
            {article.body.split(/\r?\n/).map((paragraph, index) =>
              paragraph.trim() ? (
                <p key={index}>{paragraph}</p>
              ) : null
            )}
          </div>
        </article>
      </main>
    </>
  );
}

export const getServerSideProps: GetServerSideProps<
  ArticlePageProps
> = async ({ params }) => {
  const slug = params?.slug;
  if (typeof slug !== "string") {
    return { notFound: true };
  }
  const { getArticleBySlug, getPortfolioData } = await import("@/lib/content-store");
  const { getPublicPortfolioData } = await import("@/lib/public-portfolio");
  const article = await getArticleBySlug(slug);
  if (!article) {
    return { notFound: true };
  }
  return {
    props: { article, portfolioData: getPublicPortfolioData(await getPortfolioData()) },
  };
};
