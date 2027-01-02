"use client";

import React, { useEffect, useRef, type ReactNode } from "react";
import { getHeroAboutProgress } from "@/lib/hero-about-transition";

interface HeroAboutTransitionProps {
  hero: ReactNode;
  about: ReactNode;
  ignoreReducedMotion?: boolean;
}

/** The sticky stage owns layout; only its child visual is transformed. */
export function HeroAboutTransition({ hero, about, ignoreReducedMotion = true }: HeroAboutTransitionProps) {
  const transitionRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const visualRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const transition = transitionRef.current;
    const stage = stageRef.current;
    const visual = visualRef.current;
    const cover = coverRef.current;
    if (!transition || !stage || !visual || !cover) return;

    let frame = 0;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      frame = 0;
      if (preference.matches && !ignoreReducedMotion) {
        stage.style.removeProperty("--hero-sticky-top");
        visual.style.removeProperty("transform");
        visual.style.removeProperty("opacity");
        return;
      }

      const viewportHeight = window.innerHeight;
      const height = stage.offsetHeight;
      const progress = getHeroAboutProgress(
        cover.getBoundingClientRect().top,
        viewportHeight
      );
      // Tall content scrolls fully into view before the stage pins at its bottom.
      stage.style.setProperty("--hero-sticky-top", Math.min(0, viewportHeight - height) + "px");
      visual.style.transform = "translate3d(0, " + (-viewportHeight * 0.12 * progress) +
        "px, 0) scale(" + (1 - 0.06 * progress) + ")";
      visual.style.opacity = String(1 - 0.25 * progress);
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    // Keep focused controls in ordinary flow, including controls deep in long copy.
    const revealFocusedHero = (event: FocusEvent) => {
      const target = event.target as HTMLElement;
      transition.dataset.heroFocused = "true";
      const bounds = target.getBoundingClientRect();
      if (bounds.top < 112 || bounds.bottom > window.innerHeight) {
        window.scrollTo({ top: window.scrollY + bounds.top - 112, behavior: "instant" });
      }
    };
    const releaseFocusedHero = (event: FocusEvent) => {
      if (!visual.contains(event.relatedTarget as Node | null)) {
        delete transition.dataset.heroFocused;
        schedule();
      }
    };

    const observer = new ResizeObserver(schedule);
    observer.observe(stage);
    observer.observe(cover);
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    preference.addEventListener("change", schedule);
    visual.addEventListener("focusin", revealFocusedHero);
    visual.addEventListener("focusout", releaseFocusedHero);
    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      preference.removeEventListener("change", schedule);
      visual.removeEventListener("focusin", revealFocusedHero);
      visual.removeEventListener("focusout", releaseFocusedHero);
      delete transition.dataset.heroFocused;
    };
  }, [ignoreReducedMotion]);

  return (
    <div id="home" ref={transitionRef} className="hero-about-transition" data-motion-override={ignoreReducedMotion ? "true" : undefined}>
      <div ref={stageRef} className="hero-about-transition__stage">
        <div ref={visualRef} className="hero-about-transition__visual">{hero}</div>
      </div>
      <div ref={coverRef} className="hero-about-transition__cover">{about}</div>
    </div>
  );
}
