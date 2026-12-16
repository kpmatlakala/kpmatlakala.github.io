"use client";

import { Quote } from "lucide-react";
import { usePortfolioData } from "@/lib/portfolio-context";

export function TestimonialsSection() {
  const { testimonials } = usePortfolioData();
  const visibleTestimonials = testimonials.filter(
    (testimonial) => testimonial.visible !== false
  );

  if (visibleTestimonials.length === 0) {
    return null;
  }

  return (
    <section
      id="testimonials"
      className="scroll-mt-24 px-6 py-16 md:py-24"
      aria-labelledby="testimonials-heading"
    >
      <div className="container mx-auto max-w-7xl">
        <div className="mb-12 text-center">
          <h2
            id="testimonials-heading"
            className="text-4xl font-audiowide lg:text-5xl"
          >
            Testimonials
          </h2>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visibleTestimonials.map((testimonial) => (
            <figure
              key={testimonial.id}
              className="flex h-full flex-col rounded-xl border border-border bg-card p-6"
            >
              <Quote
                className="mb-4 h-6 w-6 text-muted-foreground"
                aria-hidden="true"
              />
              <blockquote className="flex-1 leading-relaxed text-muted-foreground">
                “{testimonial.quote}”
              </blockquote>
              <figcaption className="mt-6 border-t border-border pt-4">
                <p className="font-semibold">{testimonial.name}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {testimonial.role}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
