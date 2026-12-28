"use client";

import { usePortfolioData } from "@/lib/portfolio-context";
import { StickySectionHeading } from "./StickySectionHeading";

export function SkillsSection() {
  const { skills, settings } = usePortfolioData();
  const skillsCopy = settings.siteCopy.about;
  const visibleSkills = skills
    .filter((category) => category.visible !== false)
    .flatMap((category) =>
      category.skills.filter((skill) => skill.visible !== false)
    );

  if (visibleSkills.length === 0) {
    return null;
  }

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="scroll-mt-24 px-6 py-10 md:py-24"
    >
      <div className="container mx-auto grid max-w-7xl gap-12 lg:grid-cols-[minmax(13rem,0.8fr)_minmax(0,1.7fr)]">
        <StickySectionHeading
          id="skills-heading"
          title={skillsCopy.skillsHeading}
        />
        <div className="space-y-6">
          {visibleSkills.map((skill) => (
            <div
              key={skill.name}
              className="group border-b border-border pb-4"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="font-medium">{skill.name}</span>
                <span className="text-sm text-muted-foreground">
                  {skill.level ?? "—"}%
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-muted">
                <div
                  className="h-2 rounded-full bg-foreground transition-all duration-1000 ease-out"
                  style={{ width: `${skill.level ?? 0}%` }}
                />
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {skill.tools.map(
                  (tool, index) =>
                    tool && (
                      <span
                        key={index}
                        className="rounded-full bg-muted px-3 py-1 text-sm font-medium text-foreground"
                      >
                        {tool}
                      </span>
                    )
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
