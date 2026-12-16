"use client";

import React from "react";
import { usePortfolioData } from "@/lib/portfolio-context";

export function AboutSection() {
  const { profile, settings } = usePortfolioData();
  const aboutCopy = settings.siteCopy.about;

  return (
    <section id="about" className="scroll-mt-0 py-10 md:py-24 px-6 bw-gradient-bg">
      <div className="container mx-auto max-w-7xl">
        <div className="mx-auto max-w-4xl">
          <div className="mb-12">
            <h2 className="mb-8 text-4xl font-audiowide lg:text-5xl">
              {aboutCopy.heading}
            </h2>
            <div className="space-y-6 text-lg leading-relaxed text-muted-foreground">
              <p>{profile.bio}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
