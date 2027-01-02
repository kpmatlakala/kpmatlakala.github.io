"use client";

import React, { useEffect, useState } from "react";
import { HeroSection } from "@/components/portfolio/HeroSection";
import { AboutSection } from "@/components/portfolio/AboutSection";
import { HeroAboutTransition } from "@/components/portfolio/HeroAboutTransition";
import { SkillsSection } from "@/components/portfolio/SkillsSection";
import { EducationSection } from "@/components/portfolio/EducationSection";
import { ExperienceSection } from "@/components/portfolio/ExperienceSection";
import { ServicesSection } from "@/components/portfolio/ServicesSection";
import { ProjectsSection } from "@/components/portfolio/ProjectsSection";
import { CTASection } from "@/components/portfolio/CTASection";
import { TestimonialsSection } from "@/components/portfolio/TestimonialsSection";
import { Footer } from "@/components/Footer";
import FloatingHeader from "@/components/Header/FloatingHeader";
import { useMotionPreferences } from "@/components/ui/MotionPreferenceProvider";
import { usePortfolioData } from "@/lib/portfolio-context";
import { getVisibleSectionOrder, hasAdjacentHeroAboutSections } from "@/lib/hero-about-transition";

export function PortfolioLanding() {
  const [activeSection, setActiveSection] = useState<string>("home");
  const { settings } = usePortfolioData();
  const { preferences } = useMotionPreferences();
  const heroAboutParallaxEnabled = preferences.parallaxEnabled;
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

  const visibleSectionOrder = getVisibleSectionOrder(
    sectionOrder,
    hiddenSections,
    Object.entries(sections)
      .filter(([, section]) => section !== null)
      .map(([sectionId]) => sectionId)
  );

  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>("section[id], .hero-about-transition[id]");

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
  }, [settings.sectionOrder, settings.hiddenSections, settings.customSections]);

  return (
    <main className={`min-h-screen bg-background text-foreground ${visibleSectionOrder[0] !== "hero" ? "pt-28" : ""}`}>
      <FloatingHeader activeSection={activeSection} />

      {visibleSectionOrder.map((sectionId, index) => {
        const adjacentHeroAbout = hasAdjacentHeroAboutSections(
          visibleSectionOrder,
          index
        );
        if (adjacentHeroAbout && heroAboutParallaxEnabled) {
          return (
            <HeroAboutTransition
              key="hero-about-transition"
              ignoreReducedMotion={preferences.ignoreReducedMotion}
              hero={<HeroSection anchorId={null} />}
              about={sections.about}
            />
          );
        }
        if (
          heroAboutParallaxEnabled &&
          sectionId === "about" &&
          hasAdjacentHeroAboutSections(visibleSectionOrder, index - 1)
        ) {
          return null;
        }

        return <div key={sectionId}>{sections[sectionId]}</div>;
      })}
    </main>
  );
}
