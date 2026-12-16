
// components/Footer.tsx
"use client";

import React from 'react';
import Link from "next/link";
import { 
  Mail } from 'lucide-react';
import { getSocialIcon } from "@/lib/utils";
import { usePortfolioData } from "@/lib/portfolio-context";

export function Footer() {
  const { profile, settings } = usePortfolioData();
  const footerCopy = settings.siteCopy.footer;
  const visibleSocialLinks = profile.socialLinks.filter(
    (social) => social.visible !== false
  );

  return (
    <footer className="py-16 px-6 bg-foreground text-primary-foreground">
      <div className="container mx-auto max-w-6xl">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h3 className="text-2xl font-bold mb-4">{footerCopy.heading}</h3>
            <p className="text-primary-foreground/80 mb-6 leading-relaxed">
              {footerCopy.body}
            </p>
            <div className="flex items-center gap-2">
              <Mail className="h-5 w-5" />
              <a className="font-medium hover:underline" href={`mailto:${profile.email}`}>
                {profile.email}
              </a>
            </div>
          </div>
          
          <div className="flex flex-col items-start md:items-end">
            {visibleSocialLinks.length > 0 && (
            <div className="flex gap-4 mb-6">
              {visibleSocialLinks.map((social) => {
                const Icon = getSocialIcon(social.platform);
                return (
                  <a
                    key={social.platform}
                    href={social.url}
                    target={social.url.startsWith("mailto:") ? undefined : "_blank"}
                    rel={social.url.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                    aria-label={social.label}
                    className="flex h-12 w-12 items-center justify-center rounded-lg border border-primary-foreground/20 transition-colors hover:bg-primary-foreground/10"
                  >
                    <Icon className="h-5 w-5" />
                  </a>
                );
              })}
            </div>
            )}
            <p className="text-primary-foreground/60 text-sm">
              &copy; {new Date().getFullYear()}{" "}
              <Link href="/" className="underline hover:text-foreground">
                {profile.name}
              </Link>
              . {footerCopy.copyrightSuffix}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
