"use client";

import { usePortfolioData } from "@/lib/portfolio-context";
import { StickySectionHeading } from "./StickySectionHeading";

export function EducationSection() {
  const { education, settings } = usePortfolioData();
  const educationCopy = settings.siteCopy.about;
  const visibleEducation = education.filter((item) => item.visible !== false);

  if (visibleEducation.length === 0) {
    return null;
  }

  return (
    <section
      id="education"
      aria-labelledby="education-heading"
      className="scroll-mt-24 bg-muted/30 px-6 py-10 md:py-24"
    >
      <div className="container mx-auto grid max-w-7xl gap-12 lg:grid-cols-[minmax(13rem,0.8fr)_minmax(0,1.7fr)]">
        <StickySectionHeading
          id="education-heading"
          title={educationCopy.educationHeading}
        />
        <div className="grid gap-6 md:grid-cols-2">
          {visibleEducation.map((item) => (
            <article
              key={item.id}
              className="bw-card-hover rounded-lg border border-border bg-card p-6 transition-all duration-300"
            >
              <h3 className="mb-1 text-lg font-semibold">
                {item.degree || item.course}
              </h3>
              <p className="mb-1 text-sm italic text-muted-foreground">
                {item.institution} <br /> {item.duration}
              </p>
              <hr className="my-2 border-border" />
              {item.description && (
                <p className="text-sm text-muted-foreground">
                  {item.description}
                </p>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
