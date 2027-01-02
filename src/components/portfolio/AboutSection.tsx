"use client";

import React from "react";
import { usePortfolioData } from "@/lib/portfolio-context";

export function AboutSection() {
  const { profile, settings } = usePortfolioData();
  const aboutCopy = settings.siteCopy.about;

  return (
    <section
      id="about"
      className="relative scroll-mt-24 bg-transparent px-6 py-10 md:py-24"
    >
      <svg
        aria-hidden="true"
        className="hero-about-transition__edge pointer-events-none absolute inset-x-0 top-[-4rem] z-10 hidden h-24 w-full lg:block"
        viewBox="0 0 1440 96"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="about-edge-fill" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="hsl(var(--background))" />
            <stop offset="8%" stopColor="hsl(var(--background))" />
            <stop offset="60%" stopColor="hsl(var(--background))" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="about-edge-stroke" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="hsl(var(--foreground))" stopOpacity="0.16" />
            <stop offset="8%" stopColor="hsl(var(--foreground))" stopOpacity="0.16" />
            <stop offset="60%" stopColor="hsl(var(--foreground))" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M0 32 C250 48 400 14 600 30 C800 46 940 32 1080 38 C1220 44 1280 60 1340 76 C1380 88 1410 94 1440 96 L1440 96 L0 96 Z"
          fill="url(#about-edge-fill)"
        />
        <path
          d="M0 32 C250 48 400 14 600 30 C800 46 940 32 1080 38 C1220 44 1280 60 1340 76 C1380 88 1410 94 1440 96"
          fill="none"
          stroke="url(#about-edge-stroke)"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      <div className="container mx-auto max-w-7xl">
        <div className="mx-0 w-full lg:w-3/5">
          <div className="mb-12">
            <h2 className="mb-8 text-3xl font-audiowide sm:text-4xl lg:text-5xl">
              {aboutCopy.heading}
            </h2>
            <div className="space-y-6 text-base leading-relaxed text-muted-foreground sm:text-lg">
              <p>{profile.bio}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
