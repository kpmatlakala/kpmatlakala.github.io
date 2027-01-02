"use client";

import React from "react";
import dynamic from "next/dynamic";

import { PortfolioLanding } from "@/components/portfolio/PortfolioLanding";
import type { GetServerSideProps } from "next";
import type { Article } from "@/lib/articles";
import type { PortfolioData } from "@/lib/portfolio-data";
import { getPortalOrigins, isOriginHost } from "@/lib/portal-origins";


const WorkAndWritingPage = dynamic(
  () => import("@/pages/work-and-writing"),
  { ssr: true }
);
const AdminDashboard = dynamic(
  () =>
    import("@/components/admin/AdminDashboard").then(
      (module) => module.AdminDashboard
    ),
  { ssr: true }
);

interface HomePageProps {
  isWorkAndWritingSubdomain: boolean;
  isAdminSubdomain: boolean;
  portfolioData: PortfolioData;
  portfolioVersion: number | null;
  articles: Article[];
  adminName: string;
}

export default function HomePage({
  isWorkAndWritingSubdomain,
  isAdminSubdomain,
  portfolioData,
  portfolioVersion,
  articles,
  adminName,
}: HomePageProps) {
  if (isWorkAndWritingSubdomain) {
    return (
      <WorkAndWritingPage portfolioData={portfolioData} articles={articles} />
    );
  }
  if (isAdminSubdomain) {
    return (
      <AdminDashboard
        portfolioData={portfolioData}
        portfolioVersion={portfolioVersion}
        articles={articles}
        adminName={adminName}
      />
    );
  }

  return <PortfolioLanding />;
}

export const getServerSideProps: GetServerSideProps<
  HomePageProps
> = async ({ req, res }) => {
  const hostname = (req.headers.host?.split(":")[0] ?? "")
    .toLowerCase()
    .replace(/\.$/, "");
  const isWorkAndWritingSubdomain =
    hostname === "blogs.localhost" ||
    hostname === "blogs.127.0.0.1" ||
    hostname === "blogs.kpmatlakala.co.za" ||
    hostname === "www.blogs.kpmatlakala.co.za";
  const { admin, auth } = getPortalOrigins();
  if (isOriginHost(req.headers.host, auth)) {
    return { redirect: { destination: auth + "/login", permanent: false } };
  }
  const isAdminSubdomain = isOriginHost(req.headers.host, admin);
  let adminName = "";
  if (isAdminSubdomain) {
    const { getServerSession } = await import("next-auth/next");
    const { authOptions } = await import("@/lib/auth");
    const session = await getServerSession(req, res, authOptions);
    if (!session) {
      return {
        redirect: {
          destination: auth + "/login",
          permanent: false,
        },
      };
    }
    adminName = session.user?.name ?? "Admin";
  }

  const contentStore = await import("@/lib/content-store");
  const snapshot = await contentStore.getPortfolioSnapshot();
  const { getPublicPortfolioData } = await import("@/lib/public-portfolio");
  const portfolioData = isAdminSubdomain
    ? snapshot.content
    : getPublicPortfolioData(snapshot.content);
  const articles = isWorkAndWritingSubdomain
    ? await contentStore.getPublishedArticles()
    : isAdminSubdomain
      ? await contentStore.getAllArticles()
      : [];

  return {
    props: {
      isWorkAndWritingSubdomain,
      isAdminSubdomain,
      portfolioData,
      portfolioVersion: isAdminSubdomain ? snapshot.version : null,
      articles,
      adminName,
    },
  };
};
