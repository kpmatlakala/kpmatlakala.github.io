// components/ServicesSection.tsx
"use client";

import React from 'react';
import { usePortfolioData } from "@/lib/portfolio-context";
import { StickySectionHeading } from "./StickySectionHeading";

export function ServicesSection() {
  const { services, settings } = usePortfolioData();
  const servicesCopy = settings.siteCopy.services;
  const visibleServices = services.filter((service) => service.visible !== false);

  if (visibleServices.length === 0) {
    return null;
  }

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="scroll-mt-0 py-10 md:py-24 px-6"
    >
      <div className="container mx-auto grid max-w-7xl gap-12 lg:grid-cols-[minmax(13rem,0.8fr)_minmax(0,1.7fr)]">
        <StickySectionHeading
          id="services-heading"
          title={servicesCopy.heading}
          description={servicesCopy.introduction}
        />

        <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
          {visibleServices.map((service) => (
            <div
              key={service.id}
              className="bw-card-hover border border-border rounded-lg p-8 text-center transition-all duration-300"
            >
              <div className="w-16 h-16 bg-accent rounded-lg mx-auto mb-6 flex items-center justify-center">
                <div className="w-8 h-8 bg-foreground rounded opacity-60"></div>
              </div>
              
              <h3 className="text-xl font-bold mb-4">{service.title}</h3>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                {service.description}
              </p>
              
              <ul className="space-y-2">
                {service.features.map((feature, i) => (
                  <li key={i} className="text-sm text-muted-foreground flex items-center gap-2">
                    <div className="w-1 h-1 bg-foreground rounded-full"></div>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}