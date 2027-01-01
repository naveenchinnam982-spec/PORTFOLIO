"use client";

import React from "react";
import { GraduationCap, Sparkles } from "lucide-react";
import { ABOUT_CONTENT } from "@/data/content";
import { SelectionTarget } from "./SelectionTarget";

export function About() {
  return (
    <section
      id="about"
      className="relative mx-auto w-full max-w-[1440px] border-t border-cream/10 px-5 py-20 sm:px-8 sm:py-32 md:px-12 lg:px-16"
    >
      {/* Eyebrow & Two-tone headline */}
      <SelectionTarget label="Copy · eyebrow" revealDurationMs={750}>
        <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-muted">
          {ABOUT_CONTENT.eyebrow}
        </span>
      </SelectionTarget>

      <SelectionTarget
        label="Typeset · display"
        delayMs={100}
        revealDurationMs={1050}
        className="mt-3"
      >
        <h2 className="font-display text-[clamp(2.9rem,6.6vw,5.25rem)] uppercase leading-[0.88] tracking-[-0.015em]">
          <span className="block text-cream">{ABOUT_CONTENT.headlineTop}</span>
          <span className="block text-accent">
            {ABOUT_CONTENT.headlineBottom}
          </span>
        </h2>
      </SelectionTarget>

      {/* Two authentic intro paragraphs */}
      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:max-w-4xl lg:gap-8">
        <SelectionTarget label="Copy · typing" delayMs={180} revealDurationMs={900}>
          <p className="font-sans text-[14.5px] leading-[1.7] text-cream/90 sm:text-[15.5px]">
            {ABOUT_CONTENT.paragraph1}
          </p>
        </SelectionTarget>
        <SelectionTarget
          label="Copy · typing"
          delayMs={260}
          revealDurationMs={900}
          summon={false}
        >
          <p className="font-sans text-[14.5px] leading-[1.7] text-muted sm:text-[15.5px]">
            {ABOUT_CONTENT.paragraph2}
          </p>
        </SelectionTarget>
      </div>

      {/* Modern 3-column bento layout: Education + Skill Chips | How I Work | Signature Quote */}
      <div className="mt-14 grid grid-cols-1 items-start gap-8 lg:mt-16 lg:grid-cols-12 lg:gap-8">
        {/* Left: Education Card + Categorized Skill Pills */}
        <div className="lg:col-span-5">
          <SelectionTarget label="Layout · skills" delayMs={120} revealDurationMs={1000}>
            <div className="rounded-[12px] border border-accent/30 bg-surface/75 p-5 shadow-[0_12px_36px_rgba(232,69,44,0.08)] sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-accent/30 bg-accent/12 text-accent">
                    <GraduationCap className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="font-sans text-base font-semibold text-cream sm:text-[17px]">
                      {ABOUT_CONTENT.education.degree}
                    </h3>
                    <p className="font-sans text-xs text-muted">
                      {ABOUT_CONTENT.education.college}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full border border-accent/35 bg-accent/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-accent">
                  {ABOUT_CONTENT.education.period}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5 border-t border-cream/10 pt-4">
                {ABOUT_CONTENT.education.coursework.map((course) => (
                  <span
                    key={course}
                    className="rounded-full border border-cream/12 bg-canvas/70 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.08em] text-cream/80"
                  >
                    {course}
                  </span>
                ))}
              </div>
            </div>

            <dl className="mt-6 space-y-4">
              {ABOUT_CONTENT.skills.map((group) => (
                <div
                  key={group.label}
                  className="rounded-[10px] border border-cream/10 bg-surface/50 p-4"
                >
                  <dt className="mb-2.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.18em] text-accent">
                    {group.label}
                  </dt>
                  <dd className="flex flex-wrap gap-1.5">
                    {group.items.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-[4px] border border-cream/12 bg-canvas/80 px-2.5 py-1 font-sans text-xs text-cream/90 transition hover:border-accent/40 hover:text-cream"
                      >
                        {skill}
                      </span>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </SelectionTarget>
        </div>

        {/* Middle: How I Work (01–04 cards) */}
        <div className="lg:col-span-4">
          <SelectionTarget label="Review · list" delayMs={220} revealDurationMs={950}>
            <div className="mb-4 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
              <Sparkles className="h-3.5 w-3.5 text-accent" />
              <span>HOW I WORK</span>
            </div>
            <ol className="space-y-3">
              {ABOUT_CONTENT.principles.map((item) => (
                <li
                  key={item.number}
                  className="flex items-center gap-4 rounded-[10px] border border-cream/10 bg-surface/55 px-4 py-4 transition hover:border-accent/40"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] bg-accent/12 font-mono text-[11px] font-semibold text-accent">
                    {item.number}
                  </span>
                  <span className="font-sans text-[15px] font-medium text-cream">
                    {item.text}
                  </span>
                </li>
              ))}
            </ol>
          </SelectionTarget>
        </div>

        {/* Right: Signature Quote Card */}
        <div className="lg:col-span-3 lg:pt-8">
          <SelectionTarget
            label="Palette · accent"
            delayMs={300}
            revealDurationMs={1000}
            roundedClass="rounded-[12px]"
          >
            <div className="relative overflow-hidden rounded-[12px] bg-accent p-7 text-canvas shadow-[0_24px_60px_rgba(232,69,44,0.28)] transition-transform duration-500 sm:p-8 lg:rotate-[2deg] lg:hover:rotate-0">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-white/15 blur-xl"
              />
              <blockquote className="relative font-display text-[1.95rem] uppercase leading-[0.95] tracking-[-0.01em] text-canvas sm:text-[2.1rem]">
                {ABOUT_CONTENT.quoteCard.quote}
              </blockquote>
              <p className="relative mt-6 border-t border-canvas/25 pt-4 font-mono text-xs font-semibold tracking-[0.06em] text-canvas/90">
                {ABOUT_CONTENT.quoteCard.signature}
              </p>
            </div>
          </SelectionTarget>
        </div>
      </div>
    </section>
  );
}
