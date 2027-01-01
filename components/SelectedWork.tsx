"use client";

import React from "react";
import { ArrowUpRight, Code2, Cpu, RefreshCw } from "lucide-react";
import {
  GITHUB_BASE_URL,
  HIGHLIGHTED_PROJECTS,
} from "@/data/content";
import { notifyPortfolioEvent } from "@/lib/notifyOwner";
import { SelectionTarget } from "./SelectionTarget";
import { useGitHubSync } from "./GitHubSyncContext";

export function SelectedWork() {
  const {
    repoCount,
    featuredWork,
    moreProjects,
    isLiveSynced,
    isRefreshing,
    syncedCount,
    lastSyncedAt,
    refreshNow,
  } = useGitHubSync();
  return (
    <section
      id="work"
      className="relative mx-auto w-full max-w-[1440px] px-5 py-24 sm:px-8 sm:py-32 md:px-12 lg:px-16"
    >
      {/* Header row */}
      <div id="work-header" className="mb-14 grid grid-cols-1 items-end gap-8 border-b border-cream/10 pb-10 md:grid-cols-12">
        <div className="md:col-span-7">
          <SelectionTarget label="Copy · eyebrow" revealDurationMs={800}>
            <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-muted">
              SELECTED WORK
            </span>
          </SelectionTarget>
          <SelectionTarget
            label="Typeset · display"
            delayMs={120}
            revealDurationMs={1050}
            className="mt-3"
          >
            <h2 className="font-display text-[clamp(2.9rem,6.5vw,5.25rem)] uppercase leading-[0.88] tracking-[-0.015em]">
              <span className="block text-cream">IDEAS IN.</span>
              <span className="block text-accent">APPS OUT.</span>
            </h2>
          </SelectionTarget>
        </div>

        <div className="md:col-span-5 md:text-right">
          <SelectionTarget label="Copy · typing" delayMs={220} revealDurationMs={900}>
            <p className="font-sans text-sm leading-relaxed text-muted sm:text-[15px] md:ml-auto md:max-w-sm">
              Web platforms, Android apps and AI experiments, all built in public
              on GitHub.
            </p>
          </SelectionTarget>
        </div>
      </div>

      {/* Highlighted AI & IoT College Projects (from presentations) */}
      <div className="mb-12">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-accent">
            <Cpu className="h-3.5 w-3.5" />
            <span>HIGHLIGHTED AI &amp; IOT SYSTEMS</span>
          </span>
          <span className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-muted">
            ACADEMIC HARDWARE + VISION BUILDS
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
          {HIGHLIGHTED_PROJECTS.map((proj, idx) => (
            <SelectionTarget
              key={proj.number}
              label="Highlight · featured"
              delayMs={idx * 140}
              revealDurationMs={1000}
              roundedClass="rounded-[6px]"
            >
              <article className="relative flex h-full flex-col justify-between overflow-hidden rounded-[6px] border border-accent/40 bg-surface/80 p-6 shadow-[0_14px_45px_rgba(232,69,44,0.12)] sm:p-8">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-accent/15 blur-2xl"
                />
                <div className="relative">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-accent px-2.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-canvas">
                      {proj.badge}
                    </span>
                    <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-muted">
                      {proj.context}
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-2xl uppercase leading-[0.98] tracking-[0.01em] text-cream sm:text-[1.95rem]">
                    {proj.title}
                  </h3>
                  <p className="mt-2 font-sans text-sm text-cream/80 sm:text-[14.5px]">
                    {proj.description}
                  </p>

                  <ul className="mt-4 space-y-2 border-t border-cream/10 pt-4">
                    {proj.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex items-start gap-2.5 font-sans text-[13px] leading-snug text-muted sm:text-sm"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="relative mt-6 flex flex-wrap gap-1.5 pt-2">
                  {proj.chips.map((chip) => (
                    <span
                      key={chip}
                      className="rounded-[3px] border border-accent/25 bg-accent/10 px-2.5 py-1 font-mono text-[9px] font-medium uppercase tracking-[0.1em] text-cream"
                    >
                      {chip}
                    </span>
                  ))}
                </div>
              </article>
            </SelectionTarget>
          ))}
        </div>
      </div>

      {/* Six large cards in two columns (01–06) — auto-synced with live GitHub repos */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
        {featuredWork.map((project, idx) => (
          <SelectionTarget
            key={project.repo}
            label="Copy · typing"
            delayMs={idx * 120}
            revealDurationMs={1000}
            roundedClass="rounded-[4px]"
          >
            <article data-project-card={project.number} className="group flex h-full flex-col justify-between rounded-[4px] border border-cream/10 bg-surface/65 p-6 transition-colors duration-300 hover:border-accent/45 sm:p-8">
              <div>
                {/* Red number + repo tag */}
                <div className="flex items-start justify-between gap-4">
                  <span className="font-display text-4xl leading-none text-accent sm:text-5xl">
                    {project.number}
                  </span>
                  <span className="rounded-[2px] border border-cream/10 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                    {project.repo}
                  </span>
                </div>

                {/* Title & description */}
                <h3 className="mt-5 font-display text-3xl uppercase leading-[0.95] tracking-[0.005em] text-cream sm:text-[2.15rem]">
                  {project.title}
                </h3>
                <p className="mt-2 font-sans text-sm text-cream/80 sm:text-[15px]">
                  {project.description}
                </p>

                {/* Three short bullets */}
                <ul className="mt-5 space-y-2 border-t border-cream/10 pt-4">
                  {project.bullets.map((bullet) => (
                    <li
                      key={bullet}
                      className="flex items-start gap-2.5 font-sans text-[13px] leading-snug text-muted sm:text-sm"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-[7px] h-1 w-1 shrink-0 bg-accent"
                      />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Tech chips & links */}
              <div className="mt-7 flex flex-col gap-5 pt-2 sm:flex-row sm:items-end sm:justify-between">
                <div className="flex flex-wrap gap-1.5">
                  {project.chips.map((chip) => (
                    <span
                      key={chip}
                      className="rounded-[2px] border border-cream/12 bg-canvas/70 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.1em] text-cream/75"
                    >
                      {chip}
                    </span>
                  ))}
                </div>

                <div className="relative z-30 flex shrink-0 items-center gap-3">
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        void notifyPortfolioEvent(`Clicked LIVE: ${project.title}`, project.liveUrl);
                      }}
                      className="inline-flex items-center gap-1 rounded-[2px] bg-accent px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-canvas transition hover:brightness-110"
                    >
                      <span>LIVE</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  )}
                  <a
                    href={`${GITHUB_BASE_URL}${project.repo}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      void notifyPortfolioEvent(`Clicked CODE: ${project.title}`, `${GITHUB_BASE_URL}${project.repo}`);
                    }}
                    className="inline-flex items-center gap-1 rounded-[2px] border border-cream/20 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-cream transition hover:border-accent hover:text-accent"
                  >
                    <Code2 className="h-3 w-3" />
                    <span>CODE</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </article>
          </SelectionTarget>
        ))}
      </div>

      {/* More projects — compact cards grid (auto-synced with GitHub!) */}
      <div className="mt-20">
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2 border-b border-cream/10 pb-3">
          <h3 className="font-mono text-[11px] uppercase tracking-[0.22em] text-cream/90">
            MORE PROJECTS
          </h3>
          <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
            {isLiveSynced && (
              <span className="inline-flex items-center gap-1.5 text-[#4ADE80]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#4ADE80]" />
                {syncedCount > 0
                  ? `GITHUB AUTO-SYNC · +${syncedCount} NEW`
                  : `GITHUB AUTO-SYNC${lastSyncedAt ? ` · ${lastSyncedAt}` : ""}`}
              </span>
            )}
            <button
              type="button"
              onClick={refreshNow}
              disabled={isRefreshing}
              title="Check GitHub for newly pushed repositories now"
              className="inline-flex items-center gap-1 rounded-full border border-cream/15 px-2.5 py-0.5 text-[9px] text-cream/80 transition hover:border-accent hover:text-accent disabled:opacity-50"
            >
              <RefreshCw
                className={`h-2.5 w-2.5 ${isRefreshing ? "animate-spin" : ""}`}
              />
              <span>{isRefreshing ? "SYNCING" : "SYNC"}</span>
            </button>
            <span>
              {moreProjects.length} MORE · {repoCount} TOTAL ON GITHUB
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {moreProjects.map((item) => (
            <div
              key={item.repo}
              className="flex flex-col justify-between rounded-[3px] border border-cream/10 bg-surface/40 p-4 transition hover:border-cream/25"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h4 className="font-sans text-sm font-semibold text-cream">
                    {item.title}
                  </h4>
                  <div className="flex shrink-0 items-center gap-1.5">
                    {item.isNew && (
                      <span className="rounded-[2px] bg-accent px-1.5 py-[1px] font-mono text-[8px] font-semibold uppercase tracking-[0.12em] text-canvas">
                        NEW
                      </span>
                    )}
                    {item.language && (
                      <span className="rounded-[2px] border border-cream/12 px-1.5 py-[1px] font-mono text-[8px] uppercase tracking-[0.1em] text-muted">
                        {item.language}
                      </span>
                    )}
                  </div>
                </div>
                {item.description ? (
                  <p className="mt-1 font-sans text-xs leading-relaxed text-muted">
                    {item.description}
                  </p>
                ) : (
                  <p className="mt-1 font-mono text-[10px] text-muted/70">
                    {item.repo}
                  </p>
                )}
              </div>

              <div className="relative z-30 mt-4 flex items-center gap-3 pt-1">
                {item.liveUrl && (
                  <a
                    href={item.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      notifyPortfolioEvent(`Clicked LIVE: ${item.title}`, item.liveUrl);
                    }}
                    className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-accent transition hover:underline"
                  >
                    <span>LIVE</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                )}
                <a
                  href={`${GITHUB_BASE_URL}${item.repo}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    notifyPortfolioEvent(`Clicked CODE: ${item.title}`, `${GITHUB_BASE_URL}${item.repo}`);
                  }}
                  className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.12em] text-cream/75 transition hover:text-cream"
                >
                  <span>CODE</span>
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
