"use client";

import { useEffect, useRef } from "react";

export function HeroBackdrop() {
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;

    let rafId: number | null = null;
    const applyTransform = () => {
      rafId = null;
      if (!imgRef.current) return;
      const offset = Math.min(window.scrollY * 0.12, 56);
      imgRef.current.style.transform = `translate3d(0, ${offset}px, 0)`;
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(applyTransform);
    };

    applyTransform();
    window.addEventListener("scroll", onScroll, { passive: true });

    const onReducedMotionChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        window.removeEventListener("scroll", onScroll);
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        if (imgRef.current) {
          imgRef.current.style.transform = "";
        }
      }
    };
    mq.addEventListener("change", onReducedMotionChange);

    return () => {
      window.removeEventListener("scroll", onScroll);
      mq.removeEventListener("change", onReducedMotionChange);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  return (
    <div className="hero-backdrop" aria-hidden="true">
      <img
        ref={imgRef}
        src="/media/pia-hero-horizon.jpg"
        alt=""
        width={2000}
        height={1125}
        fetchPriority="high"
        className="hero-backdrop-img"
      />
      <div className="hero-backdrop-scrim" />
    </div>
  );
}
