"use client";

import React, { useEffect, useState } from "react";

/**
 * Floating pill navigation bar removed per user request.
 * Keeps only the thin red scroll-progress line running down the left edge.
 */
export function FloatingNav() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const pct =
        docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      setProgress(pct);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      id="nav-rail"
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[65] h-screen w-[2.5px] bg-cream/5"
    >
      <div
        style={{
          transform: `scaleY(${progress})`,
          transformOrigin: "top",
        }}
        className="h-full w-full bg-accent shadow-[0_0_12px_rgba(232,69,44,0.65)]"
      />
    </div>
  );
}
