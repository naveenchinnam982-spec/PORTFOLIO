"use client";

import React from "react";
import { STACK_SKILLS } from "@/data/content";
import { useSwarm } from "./SwarmContext";

export function StackMarquee() {
  const { reducedMotion } = useSwarm();

  return (
    <section
      id="stack-skills"
      aria-label="Technical stack"
      className="relative overflow-hidden border-y border-cream/10 bg-surface/35 py-10 sm:py-12"
    >
      {/* Top label row */}
      <div className="mx-auto mb-6 flex w-full max-w-[1440px] items-center justify-between px-5 sm:px-8 md:px-12 lg:px-16">
        <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
          STACK I BUILD WITH
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-accent">
          {STACK_SKILLS.length} SKILLS
        </span>
      </div>

      {/* Endless horizontal ticker, pausing on hover */}
      <div
        id="stack-technologies"
        className={`marquee-wrapper w-full overflow-hidden ${
          reducedMotion ? "marquee-paused" : ""
        }`}
      >
        <div className="marquee-track items-center">
          {[...STACK_SKILLS, ...STACK_SKILLS].map((skill, idx) => (
            <span
              key={`${skill}-${idx}`}
              className="inline-flex items-center whitespace-nowrap"
            >
              <span className="font-sans text-2xl font-light tracking-[-0.01em] text-cream/85 transition hover:text-cream sm:text-3xl lg:text-[2.1rem]">
                {skill}
              </span>
              <span
                aria-hidden="true"
                className="mx-6 inline-block h-2 w-2 rotate-45 bg-accent sm:mx-8"
              />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
