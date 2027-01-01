"use client";

import React from "react";
import { ABOUT_CONTENT } from "@/data/content";
import { SelectionTarget } from "./SelectionTarget";

export function About() {
  return (
    <section
      id="about"
      className="relative mx-auto w-full max-w-[1440px] border-t border-cream/10 px-5 py-24 sm:px-8 sm:py-32 md:px-12 lg:px-16"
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

      {/* Two intro paragraphs */}
      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:max-w-4xl">
        <SelectionTarget label="Copy · typing" delayMs={180} revealDurationMs={900}>
          <p className="font-sans text-sm leading-relaxed text-cream/85 sm:text-[15px]">
            {ABOUT_CONTENT.paragraph1}
          </p>
        </SelectionTarget>
        <SelectionTarget label="Copy · typing" delayMs={260} revealDurationMs={900} summon={false}>
          <p className="font-sans text-sm leading-relaxed text-muted sm:text-[15px]">
            {ABOUT_CONTENT.paragraph2}
          </p>
        </SelectionTarget>
      </div>

      {/* 3-column lower layout: Education & Skills | Principles | Tilted Red Quote Card */}
      <div className="mt-16 grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-10">
        {/* Left: Education & Skills */}
        <div className="lg:col-span-5">
          <SelectionTarget label="Layout · skills" delayMs={120} revealDurationMs={1000}>
            <div className="mb-5 font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
              EDUCATION &amp; SKILLS
            </div>

            <div className="border-b border-cream/10 pb-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-sans text-lg font-semibold text-cream">
                  {ABOUT_CONTENT.education.degree}
                </h3>
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent">
                  {ABOUT_CONTENT.education.period}
                </span>
              </div>
              <p className="mt-2 font-sans text-xs leading-relaxed text-muted sm:text-[13px]">
                Coursework: {ABOUT_CONTENT.education.coursework}.
              </p>
            </div>

            <dl className="divide-y divide-cream/10">
              {ABOUT_CONTENT.skills.map((group) => (
                <div
                  key={group.label}
                  className="grid grid-cols-1 gap-1.5 py-4 sm:grid-cols-12 sm:gap-3"
                >
                  <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted sm:col-span-4">
                    {group.label}
                  </dt>
                  <dd className="font-sans text-xs leading-relaxed text-cream/90 sm:col-span-8 sm:text-[13px]">
                    {group.value}
                  </dd>
                </div>
              ))}
            </dl>
          </SelectionTarget>
        </div>

        {/* Middle: Numbered Principles 01–04 */}
        <div className="lg:col-span-4">
          <SelectionTarget label="Review · list" delayMs={220} revealDurationMs={950}>
            <div className="mb-5 font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
              PRINCIPLES
            </div>
            <ol className="divide-y divide-cream/10 border-t border-cream/10">
              {ABOUT_CONTENT.principles.map((item) => (
                <li
                  key={item.number}
                  className="flex items-baseline gap-4 py-5"
                >
                  <span className="font-mono text-xs font-semibold text-accent">
                    {item.number}
                  </span>
                  <span className="font-sans text-base font-medium text-cream sm:text-[17px]">
                    {item.text}
                  </span>
                </li>
              ))}
            </ol>
          </SelectionTarget>
        </div>

        {/* Right: Solid red-orange card, slightly rotated */}
        <div className="lg:col-span-3 lg:pt-8">
          <SelectionTarget
            label="Palette · accent"
            delayMs={300}
            revealDurationMs={1000}
            roundedClass="rounded-[4px]"
          >
            <div className="relative rounded-[4px] bg-accent p-7 text-canvas shadow-[0_24px_60px_rgba(232,69,44,0.28)] transition-transform duration-500 sm:p-8 lg:rotate-[2.5deg] lg:hover:rotate-0">
              <blockquote className="font-display text-[1.95rem] uppercase leading-[0.94] tracking-[-0.01em] text-canvas sm:text-[2.1rem]">
                {ABOUT_CONTENT.quoteCard.quote}
              </blockquote>
              <p className="mt-6 font-mono text-xs font-medium tracking-[0.06em] text-canvas/85">
                {ABOUT_CONTENT.quoteCard.signature}
              </p>
            </div>
          </SelectionTarget>
        </div>
      </div>
    </section>
  );
}
