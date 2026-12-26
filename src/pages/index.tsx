"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";

import { HeroSection } from "@/components/portfolio/HeroSection";
import { AboutSection } from "@/components/portfolio/AboutSection";
import { SkillsSection } from "@/components/portfolio/SkillsSection";
import { EducationSection } from "@/components/portfolio/EducationSection";
import { ExperienceSection } from "@/components/portfolio/ExperienceSection";
import { ServicesSection } from "@/components/portfolio/ServicesSection";
import { ProjectsSection } from "@/components/portfolio/ProjectsSection";
import { CTASection } from "@/components/portfolio/CTASection";
import { TestimonialsSection } from "@/components/portfolio/TestimonialsSection";
import { Footer } from "@/components/Footer";
import FloatingHeader from "@/components/Header/FloatingHeader";
import { usePortfolioData } from "@/lib/portfolio-context";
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

function PortfolioLanding() {
  const [activeSection, setActiveSection] = useState<string>("home");
  const { settings } = usePortfolioData();
  const hiddenSections = settings.hiddenSections;
  const sectionOrder = settings.sectionOrder.filter(
    (sectionId, index, sections) => sections.indexOf(sectionId) === index
  );

  const sections: Record<string, React.ReactNode> = {
    hero: <HeroSection />,
    about: <AboutSection />,
    skills: <SkillsSection />,
    education: <EducationSection />,
    projects: settings.projectLocations.main ? <ProjectsSection /> : null,
    services: <ServicesSection />,
    experience: <ExperienceSection />,
    testimonials: <TestimonialsSection />,
    contact: <CTASection />,
    footer: <Footer />,
  };
  for (const customSection of settings.customSections) {
    sections[customSection.id] =
      customSection.visible === false ? null : (
        <section
          key={customSection.id}
          id={customSection.id}
          className="scroll-mt-24 px-6 py-16 md:py-24"
        >
          <div className="container mx-auto max-w-5xl">
            <h2 className="text-4xl font-audiowide">{customSection.title}</h2>
            <div className="mt-6 whitespace-pre-wrap text-lg leading-relaxed text-muted-foreground">
              {customSection.body}
            </div>
          </div>
        </section>
      );
  }

  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>("section[id]");
   
    const observer = new IntersectionObserver(
      (entries) => {
        let maxRatio = 0;
        let activeId: string | null = null;

        entries.forEach((entry) => {         
          if (entry.intersectionRatio > maxRatio) {
            maxRatio = entry.intersectionRatio;
            activeId = entry.target.id;
          }
        });

        if (activeId) {
          setActiveSection(activeId);
        }
      },
      {
        rootMargin: "-20% 0px -40% 0px", // adjust
        threshold: [0, 0.1, 0.25, 0.5, 0.75, 1.0],
      }
    );

    sections.forEach((section) => {
      observer.observe(section);
    });

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <FloatingHeader activeSection={activeSection} />

      {sectionOrder.map((sectionId) =>
        hiddenSections.includes(sectionId) || !(sectionId in sections) ? null : (
          <div key={sectionId}>{sections[sectionId]}</div>
        )
      )}
    </main>
  );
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
