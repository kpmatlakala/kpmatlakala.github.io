"use client";

import React, { useState, useEffect } from "react";
import { ChevronDown } from "lucide-react";
import { HeroContent } from "@/components/portfolio/HeroContent";
import { HeroPortrait } from "@/components/portfolio/HeroPortrait";

export function HeroSection({ anchorId = "home" }: { anchorId?: string | null }) {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  const renderBackgroundPattern = () => (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 1440 1000"
        preserveAspectRatio="none"
      >
        <path
          d="M1123 0 C1085 250 995 670 893 1000 L1440 1000 L1440 0 Z"
          fill="hsl(var(--foreground) / 0.08)"
        />
      </svg>
    </div>
  );

  return (
    <section
      id={anchorId ?? undefined}
      aria-label="Introduction"
      className="relative flex min-h-[100svh] items-center justify-center overflow-hidden px-6 pb-12 pt-12"
    >
      {renderBackgroundPattern()}
      <div className="container relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-10">
        <div className={`order-2 min-w-0 ${isLoaded ? "animate-fade-in" : "opacity-0"} lg:order-1`}>
          <HeroContent />
        </div>
        <div
          className={`order-1 flex justify-center ${isLoaded ? "animate-fade-in" : "opacity-0"} lg:order-2`}
          style={{ animationDelay: "0.3s" }}
        >
          <HeroPortrait />
        </div>
      </div>
      <div
        aria-hidden="true"
        className="hero-bottom-fade pointer-events-none absolute inset-x-0 bottom-0 z-20 h-40 bg-gradient-to-b from-transparent to-background md:h-56"
      />
      <div aria-hidden="true" className="absolute bottom-4 left-1/2 -translate-x-1/2 animate-bounce">
        <ChevronDown className="relative z-30 h-6 w-6 text-muted-foreground" />
      </div>
    </section>
  );
}
