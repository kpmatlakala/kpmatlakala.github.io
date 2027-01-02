"use client";

import React from "react";
import Image from "next/image";
import { usePortfolioData } from "@/lib/portfolio-context";

export function HeroPortrait() {
  const { profile, settings } = usePortfolioData();
  const heroCopy = settings.siteCopy.hero;

  return (
    <div className="relative mx-auto aspect-square h-64 w-64 md:h-80 md:w-80 lg:h-[460px] lg:w-[460px] xl:h-[500px] xl:w-[500px]">
      <div
        aria-hidden="true"
        className="hero-orb-field pointer-events-none absolute -inset-[10%]"
      >
        <div
          className="absolute inset-0 rounded-full opacity-60"
          style={{
            backgroundImage:
              "radial-gradient(circle at 38% 36%, hsl(var(--foreground) / 0.16), transparent 52%)",
          }}
        />
        <div className="absolute inset-[9%] rounded-full border border-foreground/15" />
        <div className="hero-orbit absolute left-[-8%] top-[11%] h-[78%] w-[116%] rounded-[50%] border border-foreground/20" />
        <div className="hero-orbit hero-orbit--reverse absolute left-[13%] top-[-4%] h-[108%] w-[72%] rounded-[50%] border border-foreground/15" />
      </div>
      <div className="relative z-10 h-full w-full overflow-hidden rounded-full bg-gradient-to-t from-primary-foreground to-transparent">
        <picture className="absolute inset-0">
          <source
            media="(min-width: 1024px)"
            srcSet={profile.bannerImage || profile.profileImage}
          />
          <Image
            src={profile.profileImage}
            alt="Profile"
            fill
            className="object-cover grayscale transition-all duration-700 hover:grayscale-0 lg:object-contain"
            priority={false}
            sizes="(min-width: 1280px) 500px, (min-width: 1024px) 460px, (min-width: 768px) 320px, 256px"
          />
        </picture>
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-primary-foreground to-transparent p-16" />
      </div>

      {heroCopy.availabilityBadgeVisible !== false && (
        <div className="absolute -right-2 -top-2 flex h-16 w-16 items-center justify-center rounded-full bg-foreground text-xs font-bold text-primary-foreground">
          {heroCopy.availabilityBadge}
        </div>
      )}
    </div>
  );
}
