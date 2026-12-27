"use client";

import { animate, stagger, type JSAnimation } from "animejs";
import { useEffect } from "react";

export function PageMotion() {
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;

    const activeAnims: JSAnimation[] = [];
    const register = (anim: JSAnimation) => {
      activeAnims.push(anim);
      return anim;
    };

    const heroItems = document.querySelectorAll<HTMLElement>(".hero-centered > *");
    if (heroItems.length > 0) {
      register(
        animate(heroItems, {
          opacity: [0, 1],
          translateY: [14, 0],
          delay: stagger(75),
          duration: 700,
          ease: "outExpo",
        }),
      );
    }

    const specItems = document.querySelectorAll<HTMLElement>(".hero-spec-item");
    if (specItems.length > 0) {
      register(
        animate(specItems, {
          opacity: [0, 1],
          translateY: [10, 0],
          delay: stagger(55, { start: 220 }),
          duration: 560,
          ease: "outExpo",
        }),
      );
    }

    const groups = document.querySelectorAll<HTMLElement>(
      ".feature-bento, .items-grid, .stats-grid, .pricing-grid",
    );

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const target = entry.target as HTMLElement;
          observer.unobserve(target);
          const children = target.children;
          if (children.length === 0) continue;
          register(
            animate(children, {
              opacity: [0, 1],
              translateY: [16, 0],
              delay: stagger(60),
              duration: 640,
              ease: "outExpo",
            }),
          );
        }
      },
      { threshold: 0.14 },
    );

    for (const group of groups) {
      observer.observe(group);
    }

    const cleanup = () => {
      observer.disconnect();
      for (const anim of activeAnims) {
        anim.revert();
      }
      activeAnims.length = 0;
    };

    const onReducedChange = (e: MediaQueryListEvent) => {
      if (e.matches) cleanup();
    };
    mq.addEventListener("change", onReducedChange);

    return () => {
      mq.removeEventListener("change", onReducedChange);
      cleanup();
    };
  }, []);

  return null;
}
