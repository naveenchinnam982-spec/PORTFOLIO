"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { HERO_CONTENT } from "@/data/content";
import { useSwarm } from "./SwarmContext";
import { useGitHubSync } from "./GitHubSyncContext";

function CountUpStat({
  target,
  prefix = "",
  active,
}: {
  target: number;
  prefix?: string;
  active: boolean;
}) {
  const { enabled, reducedMotion } = useSwarm();
  const [val, setVal] = useState(!enabled || reducedMotion ? target : 0);
  const valRef = useRef(val);
  valRef.current = val;

  useEffect(() => {
    if (!enabled || reducedMotion) {
      setVal(target);
      return;
    }
    if (!active) return;

    const from = valRef.current;
    if (from === target) return;

    let start: number | null = null;
    const dur = 650;
    let raf = 0;
    let settled = false;
    const step = (now: number) => {
      if (settled) return;
      if (start === null) start = now;
      const t = Math.min(1, Math.max(0, (now - start) / dur));
      const eased = 1 - Math.pow(1 - t, 3);
      setVal(Math.round(from + eased * (target - from)));
      if (t < 1) {
        raf = requestAnimationFrame(step);
      } else {
        settled = true;
        setVal(target);
      }
    };
    raf = requestAnimationFrame(step);
    const settleTimer = window.setTimeout(() => {
      settled = true;
      cancelAnimationFrame(raf);
      setVal(target);
    }, dur + 80);
    return () => {
      settled = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(settleTimer);
    };
  }, [active, enabled, reducedMotion, target]);

  const formatted =
    prefix === "0" && val < 10 ? `0${val}` : `${prefix}${val}`;

  return <span>{formatted}</span>;
}

export function Hero() {
  const { enabled, introPhase, reducedMotion } = useSwarm();
  const { repoCount, liveDemoCount } = useGitHubSync();
  const portraitRef = useRef<HTMLDivElement | null>(null);
  const [imgMissing, setImgMissing] = useState(false);

  const dynamicStats = [
    { value: repoCount, prefix: "", label: "PUBLIC REPOS" },
    { value: liveDemoCount, prefix: liveDemoCount < 10 ? "0" : "", label: "LIVE DEMOS" },
    { value: 28, prefix: "'", label: "GRADUATING" },
  ];

  // Gentle mouse parallax on portrait
  useEffect(() => {
    if (reducedMotion) return;
    const onMove = (e: MouseEvent) => {
      const el = portraitRef.current;
      if (!el) return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 18;
      const ny = (e.clientY / window.innerHeight - 0.5) * 12;
      el.style.transform = `translate3d(${nx.toFixed(1)}px, ${ny.toFixed(1)}px, 0)`;
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, [reducedMotion]);

  const instant = !enabled || reducedMotion;
  const isWireframe = !instant && introPhase === "wireframe";
  const isTyping = !instant && introPhase === "typing";

  // Let AgentSwarm's true drag-to-create boxes visibly reveal Hero text (no redundant opacity-0 conflict!)
  const showTitle = true;
  const showPortrait =
    instant || introPhase === "materialize" || introPhase === "typing" || introPhase === "idle" || introPhase === "wireframe";
  const showName = true;
  const showRest = true;

  const scrollToWork = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    document.getElementById("work")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="home"
      className="relative flex min-h-[100svh] w-full max-w-full flex-col justify-end overflow-hidden px-5 pb-24 pt-16 sm:min-h-screen sm:px-8 sm:pb-20 sm:pt-20 md:px-12 lg:max-h-[1040px] lg:px-16 lg:pb-16"
    >
      {/* Massive full-width red gradient PORTFOLIO word BEHIND portrait */}
      <div
        id="hero-title"
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-[7%] z-0 flex justify-center overflow-hidden px-1 transition-all duration-400 sm:top-[6%] lg:top-[5%] ${
          showTitle ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
        }`}
      >
        <div className="relative w-full text-center">
          <span className="hero-portfolio-text block select-none whitespace-nowrap font-display text-[22.5vw] uppercase leading-[0.82] tracking-[-0.025em] sm:text-[23vw] lg:text-[23.5vw]">
            {HERO_CONTENT.bigBackdropWord}
          </span>
        </div>
      </div>

      {/* Reference-style Figma wireframe box over giant PORTFOLIO during wireframe phase */}
      {isWireframe && (
        <div
          aria-hidden="true"
          style={{ transformOrigin: "top left" }}
          className="figma-selection-box pointer-events-none absolute inset-x-6 top-[7%] z-20 h-[28vh] sm:inset-x-10 lg:inset-x-16 lg:h-[36vh]"
        >
          <span className="figma-handle -left-[3px] -top-[3px]" />
          <span className="figma-handle -right-[3px] -top-[3px]" />
          <span className="figma-handle -bottom-[3px] -left-[3px]" />
          <span className="figma-handle -bottom-[3px] -right-[3px]" />
          <span className="absolute -top-5 left-2 rounded-[3px] bg-selection px-1.5 py-[1px] font-mono text-[8px] font-semibold uppercase tracking-[0.06em] text-white">
            Layout 972 × 420
          </span>
        </div>
      )}

      {/* Center transparent B&W portrait cutout IN FRONT of PORTFOLIO */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex justify-center">
        <div
          id="hero-portrait"
          ref={portraitRef}
          style={{ willChange: "transform" }}
          className={`relative flex h-[68vh] w-full max-w-[460px] items-end justify-center transition-opacity duration-400 sm:h-[86vh] sm:max-w-[740px] md:translate-x-[3%] lg:h-[96vh] lg:max-w-[920px] lg:translate-x-[2%] ${
            showPortrait ? "opacity-45 sm:opacity-70 md:opacity-100" : "opacity-0"
          }`}
        >
          <div
            aria-hidden="true"
            className="portrait-rim-glow absolute bottom-[6%] left-1/2 h-[84%] w-[98%] -translate-x-1/2 rounded-full opacity-95"
          />

          {/* Reference wireframe frame around portrait during intro */}
          {isWireframe && (
            <div className="figma-selection-box pointer-events-none absolute inset-x-10 bottom-8 top-12 z-20">
              <span className="figma-handle -left-[3px] -top-[3px]" />
              <span className="figma-handle -right-[3px] -top-[3px]" />
              <span className="figma-handle -bottom-[3px] -left-[3px]" />
              <span className="figma-handle -bottom-[3px] -right-[3px]" />
              <span className="absolute -top-5 left-0 rounded-[3px] bg-selection px-1.5 py-[1px] font-mono text-[8px] font-semibold uppercase tracking-[0.06em] text-white">
                Portrait · cutout
              </span>
            </div>
          )}

          {!imgMissing ? (
            <img
              src="/naveen_v2.png"
              alt="Portrait of Naveen Chinnam"
              onError={() => setImgMissing(true)}
              className="portrait-fade relative z-10 h-full w-auto max-w-full origin-bottom scale-[1.05] object-contain object-bottom drop-shadow-[0_0_38px_rgba(232,69,44,0.48)] sm:scale-[1.07]"
            />
          ) : (
            <div
              aria-label="Portrait placeholder silhouette"
              className="portrait-fade relative z-10 flex h-[78%] w-[72%] items-end justify-center rounded-t-full border border-cream/10 bg-surface/80"
            >
              <span className="mb-20 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                ADD /public/naveen_v2.png
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Main foreground Hero grid */}
      <div className="relative z-20 mx-auto grid w-full max-w-[1440px] grid-cols-1 items-end gap-8 md:grid-cols-12">
        {/* LEFT column */}
        <div className="relative min-w-0 max-w-full pb-1 md:col-span-6 lg:col-span-5 lg:pt-28">
          {/* Greeting & Name (shows blue selection highlight during wireframe like frame 1.33s of reference!) */}
          <div id="hero-name" className="relative">
            {isWireframe && (
              <div
                aria-hidden="true"
                className="figma-selection-box pointer-events-none absolute -inset-2 z-30"
              >
                <span className="figma-handle -left-[3px] -top-[3px]" />
                <span className="figma-handle -right-[3px] -top-[3px]" />
                <span className="figma-handle -bottom-[3px] -left-[3px]" />
                <span className="figma-handle -bottom-[3px] -right-[3px]" />
                <span className="absolute -top-5 left-0 rounded-[3px] bg-selection px-1.5 py-[1px] font-mono text-[8px] font-semibold uppercase tracking-[0.06em] text-white">
                  Typeset · hero
                </span>
              </div>
            )}

            <p
              className={`font-hand text-xl text-cream/95 transition-opacity duration-300 sm:text-2xl ${
                showName ? "opacity-100" : "opacity-0"
              }`}
            >
              {HERO_CONTENT.greeting}
            </p>

            <h1
              className={`mt-2 flex flex-col gap-1.5 font-display uppercase leading-[0.98] tracking-[0.02em] text-cream transition-all duration-300 sm:gap-2 ${
                showName
                  ? "translate-y-0 opacity-100"
                  : "translate-y-2 opacity-0"
              }`}
            >
              <span
                className={`block w-fit text-[clamp(2.85rem,11.5vw,5.4rem)] sm:text-[clamp(3.2rem,6.8vw,5.4rem)] ${
                  isWireframe ? "bg-selection/45 px-1.5" : ""
                }`}
              >
                {HERO_CONTENT.firstName}
              </span>
              <span
                className={`inline-flex w-fit items-baseline text-[clamp(2.85rem,11.5vw,5.4rem)] sm:text-[clamp(3.2rem,6.8vw,5.4rem)] ${
                  isWireframe ? "bg-selection/45 px-1.5" : ""
                }`}
              >
                <span>{HERO_CONTENT.lastName}</span>
                <span
                  aria-hidden="true"
                  className="ml-1.5 inline-block h-[0.14em] w-[0.14em] rounded-[1px] bg-accent"
                />
              </span>
            </h1>
          </div>

          {/* Role & Bio (inside crisp Lint · typing selection box during typing phase like reference!) */}
          <div id="hero-bio" className="relative mt-3 max-w-md">
            {(isWireframe || isTyping) && (
              <div
                aria-hidden="true"
                className="figma-selection-box pointer-events-none absolute -inset-1.5 z-30"
              >
                <span className="figma-handle -left-[3px] -top-[3px]" />
                <span className="figma-handle -right-[3px] -top-[3px]" />
                <span className="figma-handle -bottom-[3px] -left-[3px]" />
                <span className="figma-handle -bottom-[3px] -right-[3px]" />
                <span className="absolute -top-5 left-0 rounded-[3px] bg-selection px-1.5 py-[1px] font-mono text-[8px] font-semibold uppercase tracking-[0.06em] text-white">
                  {isWireframe ? "Copy · frame" : "Lint · typing"}
                </span>
              </div>
            )}

            <p
              className={`mt-4 font-mono text-[11px] font-semibold uppercase leading-relaxed tracking-[0.16em] text-accent transition-opacity duration-300 sm:text-xs ${
                showRest ? "opacity-100" : "opacity-0"
              }`}
            >
              {HERO_CONTENT.role}
            </p>

            <p
              className={`mt-2.5 font-sans text-[13px] leading-[1.52] text-cream/85 transition-opacity duration-250 sm:mt-3 sm:text-[14.5px] sm:leading-[1.65] ${
                showRest ? "opacity-100" : "opacity-0"
              }`}
            >
              {HERO_CONTENT.bio}
              {isTyping && <span aria-hidden="true" className="typing-caret" />}
            </p>
          </div>

          {/* CTA button & metadata */}
          <div id="hero-actions" className="relative mt-6">
            <div
              className={`flex items-center gap-4 transition-opacity duration-300 ${
                showRest ? "opacity-100" : "opacity-0"
              }`}
            >
              <a
                href="#work"
                onClick={scrollToWork}
                className="group relative z-30 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-canvas transition hover:brightness-110 active:scale-[0.98]"
              >
                <span>{HERO_CONTENT.ctaLabel}</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </div>

            <p
              className={`mt-4 max-w-sm font-mono text-[9.5px] uppercase tracking-[0.16em] text-muted transition-opacity duration-300 sm:text-[10px] ${
                showRest ? "opacity-100" : "opacity-0"
              }`}
            >
              {HERO_CONTENT.locationLine}
            </p>
          </div>
        </div>

        {/* Center spacer for desktop portrait */}
        <div className="hidden md:col-span-3 md:block lg:col-span-5" />

        {/* RIGHT column: count-up stats */}
        <div
          id="hero-stats"
          className={`relative grid grid-cols-3 gap-3 border-t border-cream/10 pt-5 transition-opacity duration-300 md:col-span-3 md:flex md:flex-col md:items-end md:gap-6 md:border-t-0 md:pr-2 md:pt-0 md:text-right lg:col-span-2 lg:pr-4 ${
            showTitle ? "opacity-100" : "opacity-0"
          }`}
        >
          {isWireframe && (
            <div
              aria-hidden="true"
              className="figma-selection-box pointer-events-none absolute -inset-2 z-30"
            >
              <span className="figma-handle -left-[3px] -top-[3px]" />
              <span className="figma-handle -right-[3px] -top-[3px]" />
              <span className="figma-handle -bottom-[3px] -left-[3px]" />
              <span className="figma-handle -bottom-[3px] -right-[3px]" />
              <span className="absolute -top-5 right-0 rounded-[3px] bg-selection px-1.5 py-[1px] font-mono text-[8px] font-semibold uppercase tracking-[0.06em] text-white">
                Index · stats
              </span>
            </div>
          )}

          {dynamicStats.map((stat) => (
            <div key={stat.label} className="relative">
              <div className="font-display text-3xl leading-none text-accent sm:text-4xl lg:text-[2.85rem]">
                <CountUpStat
                  target={stat.value}
                  prefix={stat.prefix}
                  active={showTitle}
                />
              </div>
              <div className="mt-1 font-mono text-[9px] uppercase tracking-[0.18em] text-muted sm:text-[10px]">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
