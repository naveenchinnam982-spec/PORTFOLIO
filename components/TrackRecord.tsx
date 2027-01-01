"use client";

import React, { useEffect, useRef, useState } from "react";
import { TRACK_RECORD } from "@/data/content";
import { SelectionTarget } from "./SelectionTarget";
import { useSwarm } from "./SwarmContext";
import { useGitHubSync } from "./GitHubSyncContext";

export function TrackRecord() {
  const { enabled, reducedMotion } = useSwarm();
  const { repoCount } = useGitHubSync();
  const countRef = useRef<HTMLDivElement | null>(null);
  const [count, setCount] = useState(
    !enabled || reducedMotion ? repoCount : 0
  );
  const animatedRef = useRef(false);

  useEffect(() => {
    if (!enabled || reducedMotion || animatedRef.current) {
      setCount(repoCount);
    }
  }, [enabled, reducedMotion, repoCount]);

  useEffect(() => {
    if (!enabled || reducedMotion) {
      setCount(repoCount);
      return;
    }
    const el = countRef.current;
    if (!el || animatedRef.current) return;

    const obs = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || animatedRef.current) return;
        animatedRef.current = true;
        obs.disconnect();

        let start: number | null = null;
        const dur = 1100;
        let raf = 0;
        let settled = false;
        const tick = (now: number) => {
          if (settled) return;
          if (start === null) start = now;
          const t = Math.min(1, Math.max(0, (now - start) / dur));
          const eased = 1 - Math.pow(1 - t, 3);
          setCount(Math.round(eased * repoCount));
          if (t < 1) {
            raf = requestAnimationFrame(tick);
          } else {
            settled = true;
            setCount(repoCount);
          }
        };
        raf = requestAnimationFrame(tick);
        window.setTimeout(() => {
          settled = true;
          cancelAnimationFrame(raf);
          setCount(repoCount);
        }, dur + 80);
      },
      { threshold: 0.25 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [enabled, reducedMotion, repoCount]);

  return (
    <section
      id="experience-track"
      aria-label="Track record"
      className="relative mx-auto w-full max-w-[1440px] px-5 py-24 sm:px-8 sm:py-32 md:px-12 lg:px-16"
    >
      <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
        {/* Left: Eyebrow, two-tone headline, huge red count-up 22. */}
        <div className="lg:col-span-6">
          <SelectionTarget label="Copy · eyebrow" revealDurationMs={750}>
            <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-muted">
              {TRACK_RECORD.eyebrow}
            </span>
          </SelectionTarget>

          <SelectionTarget
            label="Layout · headline"
            delayMs={100}
            revealDurationMs={1050}
            className="mt-3"
          >
            <h2 className="font-display text-[clamp(2.8rem,6.2vw,5rem)] uppercase leading-[0.89] tracking-[-0.015em]">
              <span className="block text-cream">
                {TRACK_RECORD.headlineTop}
              </span>
              <span className="block text-accent">
                {TRACK_RECORD.headlineBottom}
              </span>
            </h2>
          </SelectionTarget>

          <div ref={countRef} className="mt-8">
            <SelectionTarget
              label="Index · count"
              delayMs={240}
              revealDurationMs={950}
            >
              <div className="font-display text-[clamp(5rem,13vw,9.5rem)] leading-[0.84] tracking-[-0.02em] text-accent">
                {count}
                <span className="text-accent">.</span>
              </div>
              <p className="mt-3 font-sans text-sm text-muted sm:text-[15px]">
                {TRACK_RECORD.caption}
              </p>
            </SelectionTarget>
          </div>
        </div>

        {/* Right: Hairline-divided milestone rows */}
        <div className="lg:col-span-6 lg:pt-12">
          <div className="divide-y divide-cream/12 border-y border-cream/12">
            {TRACK_RECORD.rows.map((row, idx) => (
              <SelectionTarget
                key={row.title}
                label="Copy · typing"
                delayMs={idx * 100}
                revealDurationMs={900}
                summon={idx < 2}
              >
                <div className="flex items-baseline justify-between gap-6 py-6 sm:py-7">
                  <div>
                    <h3 className="font-sans text-base font-medium text-cream sm:text-lg">
                      {row.title}
                    </h3>
                    <p className="mt-1 font-sans text-xs text-muted sm:text-sm">
                      {row.subtitle}
                    </p>
                  </div>
                  <span className="shrink-0 font-display text-xl tracking-[0.02em] text-accent sm:text-2xl">
                    {row.tag}
                  </span>
                </div>
              </SelectionTarget>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
