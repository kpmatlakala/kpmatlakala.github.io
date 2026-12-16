'use client';

import React, { useEffect, useState } from 'react';
import { Mail } from 'lucide-react';
import { usePortfolioData } from "@/lib/portfolio-context";

export function CTASection() {
  const { profile, settings } = usePortfolioData();
  const contactCopy = settings.siteCopy.contact;
  const linkedin = profile.socialLinks.find(
    (link) => link.platform === "linkedin" && link.visible !== false
  );
  const [workAndWritingUrl, setWorkAndWritingUrl] = useState(
    process.env.NODE_ENV === "development"
      ? "http://blogs.localhost:3000"
      : "https://blogs.kpmatlakala.co.za"
  );

  useEffect(() => {
    const isLocalDevelopment =
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1" ||
      window.location.hostname === "[::1]";

    if (isLocalDevelopment) {
      const port = window.location.port ? `:${window.location.port}` : "";
      setWorkAndWritingUrl(`http://blogs.localhost${port}`);
    }
  }, []);

  return (
    <section id="contact" className="scroll-mt-0 py-8 md:py-24 px-6 bw-gradient-bg">
      <div className="container mx-auto max-w-4xl text-center">
        <h2 className="text-4xl lg:text-5xl font-audiowide mb-6">
          {contactCopy.heading}
        </h2>
        <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto leading-relaxed">
          {contactCopy.body}
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          {/* Get In Touch => LinkedIn */}
          <a
            href={
              linkedin?.url ?? `mailto:${profile.email}`
            }
            target="_blank"
            rel="noopener noreferrer"
            className="bg-foreground text-background px-8 py-4 rounded-lg font-medium hover:bg-muted-foreground transition-colors flex items-center gap-2 justify-center"
          >
            <Mail className="h-5 w-5" />
            {contactCopy.primaryLabel}
          </a>

          {/* Work & Writing */}
          <a
            href={workAndWritingUrl}
            className="border border-border px-8 py-4 rounded-lg font-medium hover:bg-accent transition-colors text-foreground"
          >
            {contactCopy.secondaryLabel}
          </a>
        </div>
      </div>
    </section>
  );
}
