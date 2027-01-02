"use client";

import React from "react";
import { ArrowRight, Download, Mail } from "lucide-react";
import { usePortfolioData } from "@/lib/portfolio-context";
import { getSocialIcon } from "@/lib/utils";

export function HeroContent() {
  const { profile, settings } = usePortfolioData();
  const heroCopy = settings.siteCopy.hero;
  const visibleSocialLinks = profile.socialLinks.filter(
    (social) => social.visible !== false
  );

  return (
    <div className="min-w-0 space-y-6 break-words text-center lg:text-left">
      <h1 className="text-4xl font-audiowide leading-none tracking-tight lg:text-5xl xl:text-6xl">
        {heroCopy.greeting}
      </h1>
      <h2 className="text-2xl font-semibold tracking-tight lg:text-4xl xl:text-6xl">
        {heroCopy.namePrefix}{" "}
        <span className="text-primary">{profile.name}</span>
      </h2>

      <p className="mx-auto max-w-lg text-lg leading-relaxed text-muted-foreground lg:mx-0">
        {profile.title}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-4 lg:justify-start">
        {heroCopy.downloadCvVisible !== false && (
          <button className="group flex h-12 items-center gap-3 rounded-md border border-border px-6 transition-all duration-300 hover:bg-accent">
            <Download className="h-5 w-5" />
            <span className="font-medium">{heroCopy.downloadCvLabel}</span>
          </button>
        )}

        {heroCopy.viewMyWorkVisible !== false && (
          <button
            type="button"
            className="group hidden h-12 items-center gap-3 rounded-md bg-foreground px-6 text-primary-foreground transition-colors hover:bg-muted-foreground md:flex lg:hidden"
          >
            <span className="font-medium">{heroCopy.viewMyWorkLabel}</span>
            <ArrowRight className="h-5 w-5" />
          </button>
        )}

        {visibleSocialLinks.length > 0 && (
          <>
            {heroCopy.downloadCvVisible !== false && (
              <div className="hidden h-6 w-px bg-border sm:block" />
            )}
            <div className="flex items-center gap-4">
              {visibleSocialLinks.map((social, index) => {
                const Icon = getSocialIcon(social.platform);
                return (
                  <button
                    type="button"
                    aria-label={social.platform}
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md border border-border transition-all duration-300 hover:border-foreground hover:bg-accent"
                    key={index}
                    onClick={() => window.open(social.url, "_blank")}
                  >
                    <Icon className="h-4 w-4" />
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>

      <div className="text-center text-sm text-muted-foreground lg:text-left">
        {heroCopy.availabilityTextVisible !== false && (
          <p>{heroCopy.availabilityText}</p>
        )}
        <p className="inline-flex items-center justify-center gap-1 font-medium text-foreground">
          <a
            href={`mailto:${profile.email}`}
            className="inline-flex break-all items-center gap-1 hover:underline"
          >
            <Mail className="h-4 w-4" />
            {profile.email}
          </a>
        </p>
      </div>
    </div>
  );
}
