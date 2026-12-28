"use client";

import React, { useState } from "react";
import { usePortfolioData } from "@/lib/portfolio-context";
import { ProjectCard } from "@/components/ui/ProjectCard";
import IframeProjectCard from "../ui/IFrameProjectCard";
import { StickySectionHeading } from "./StickySectionHeading";

export function ProjectsSection() {
  const [showAll, setShowAll] = useState(false);
  const { projects, settings } = usePortfolioData();
  const projectsCopy = settings.siteCopy.projects;

  // Sort projects by featured and year
  const sortedProjects = projects.filter((project) => project.visible !== false).sort((a, b) => {
    if (a.featured && !b.featured) return -1;
    if (!a.featured && b.featured) return 1;
    return parseInt(b.year) - parseInt(a.year);
  });

  // Pull out the iframe project explicitly
  const iframeProject = sortedProjects.find((p) => p.id === 4);

  // Show top 3 regular (non-iframe) projects
  const firstThree = sortedProjects
    .filter((p) => p.id !== 4)
    .slice(0, 3);

  // Show remaining (excluding iframe and top 3)
  const remainingProjects = sortedProjects.filter(
    (p) => !firstThree.includes(p) && p.id !== 4
  );

  if (sortedProjects.length === 0) {
    return null;
  }

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="scroll-mt-0 py-16 md:py-24 px-6"
    >
      <div className="container mx-auto grid max-w-7xl gap-12 lg:grid-cols-[minmax(13rem,0.8fr)_minmax(0,1.7fr)]">
        <StickySectionHeading
          id="projects-heading"
          title={projectsCopy.heading}
          description={projectsCopy.introduction}
        />

        <div>
          <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
            {firstThree.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}

            {iframeProject && (
              <div className="col-span-full">
                <IframeProjectCard project={iframeProject} />
              </div>
            )}

            {showAll &&
              remainingProjects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
          </div>

          {remainingProjects.length > 0 && (
            <div className="mt-10 text-center">
              <button
                type="button"
                onClick={() => setShowAll(!showAll)}
                className="rounded-md border border-border px-6 py-3 transition hover:bg-accent"
              >
                {showAll
                  ? projectsCopy.showLessLabel
                  : projectsCopy.showMoreLabel}
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
