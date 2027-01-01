"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowDown,
  Moon,
  Pause,
  Play,
  Power,
  RotateCcw,
  Square,
  Sun,
  Volume2,
  VolumeX,
} from "lucide-react";
import { SWARM_AGENTS } from "@/data/content";
import { useSwarm } from "./SwarmContext";

export function ControlBar() {
  const {
    enabled,
    paused,
    autoScroll,
    muted,
    agentCount,
    activeAgentIndex,
    toggleAgents,
    togglePause,
    toggleAutoScroll,
    stopSwarm,
    toggleMute,
    replayIntroVideo,
  } = useSwarm();

  const activeAgent = SWARM_AGENTS[activeAgentIndex] ?? SWARM_AGENTS[0];
  const activeAgentNum = String(activeAgentIndex + 1).padStart(2, "0");

  const [lightMode, setLightMode] = useState(false);

  useEffect(() => {
    // Always open in Dark Cinema theme (#0B0A0E); switch to Bright only when clicked
    document.documentElement.classList.remove("light");
    setLightMode(false);
    try {
      localStorage.removeItem("naveen_theme");
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleTheme = () => {
    const next = !lightMode;
    setLightMode(next);
    document.documentElement.classList.toggle("light", next);
  };

  return (
    <>
      {/* Desktop bottom-left Sound + Dark/Bright + Replay buttons (hidden inside combined dock on < sm) */}
      <div className="pointer-events-auto fixed bottom-4 left-4 z-[85] hidden items-center gap-1.5 sm:flex">
        <button
          type="button"
          onClick={toggleMute}
          aria-label={muted ? "Unmute background song" : "Mute background song"}
          title={muted ? "Unmute background song & clicks" : "Mute background song"}
          className="flex h-7 w-7 items-center justify-center rounded-full border border-cream/15 bg-surface/90 text-cream/75 backdrop-blur-md transition hover:border-accent/60 hover:text-cream"
        >
          {muted ? (
            <VolumeX className="h-3 w-3" />
          ) : (
            <Volume2 className="h-3 w-3 text-accent" />
          )}
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={lightMode ? "Switch to dark theme" : "Switch to bright theme"}
          title={lightMode ? "Dark mode" : "Bright mode"}
          className="flex h-7 w-7 items-center justify-center rounded-full border border-cream/15 bg-surface/90 text-cream/75 backdrop-blur-md transition hover:border-accent/60 hover:text-accent"
        >
          {lightMode ? <Moon className="h-3 w-3" /> : <Sun className="h-3 w-3" />}
        </button>

        <button
          type="button"
          onClick={replayIntroVideo}
          aria-label="Replay intro animation"
          title="Replay intro animation"
          className="flex h-7 w-7 items-center justify-center rounded-full border border-cream/15 bg-surface/90 text-cream/75 backdrop-blur-md transition hover:border-accent/60 hover:text-accent"
        >
          <RotateCcw className="h-3 w-3" />
        </button>
      </div>

      {/* Responsive bottom-center dock — single non-overlapping pill on mobile, clean centered pill on desktop */}
      <div
        role="toolbar"
        aria-label="Agent swarm controls"
        className="pointer-events-auto fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-1/2 z-[85] flex max-w-[calc(100vw-16px)] -translate-x-1/2 items-center gap-1 rounded-full border border-cream/15 bg-[#121116]/95 p-[3px] shadow-[0_8px_28px_rgba(0,0,0,0.65)] backdrop-blur-md sm:bottom-4 sm:gap-1.5 sm:pl-3"
      >
        {/* Mobile-only compact utility buttons merged inside the single pill so nothing overlaps at 360px! */}
        <div className="flex items-center gap-1 border-r border-cream/12 pr-1 sm:hidden">
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? "Unmute background song" : "Mute background song"}
            className="flex h-7 w-7 items-center justify-center rounded-full text-cream/80 transition active:scale-95"
          >
            {muted ? (
              <VolumeX className="h-3.5 w-3.5" />
            ) : (
              <Volume2 className="h-3.5 w-3.5 text-accent" />
            )}
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={lightMode ? "Switch to dark theme" : "Switch to bright theme"}
            className="flex h-7 w-7 items-center justify-center rounded-full text-cream/80 transition active:scale-95"
          >
            {lightMode ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={replayIntroVideo}
            aria-label="Replay intro animation"
            className="flex h-7 w-7 items-center justify-center rounded-full text-cream/80 transition active:scale-95"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Status dot + live agent counter */}
        <div className="flex items-center gap-1 whitespace-nowrap pl-1 pr-0.5 font-mono text-[8.5px] uppercase tracking-[0.1em] text-cream/90 sm:gap-1.5 sm:pl-0 sm:pr-1 sm:text-[9px] sm:tracking-[0.12em]">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              !enabled
                ? "bg-muted"
                : paused
                ? "bg-amber-400"
                : "live-dot bg-[#4ADE80]"
            }`}
          />
          <span className="hidden sm:inline">
            {!enabled
              ? "AGENTS OFF"
              : paused
              ? "PAUSED"
              : `${agentCount} AGENTS LIVE`}
          </span>
          <span className="inline sm:hidden">
            {!enabled ? "OFF" : paused ? "PAUSED" : `${agentCount}`}
          </span>
        </div>

        {/* Live sequential active-agent indicator (desktop/tablet) */}
        {enabled && (
          <div
            data-testid="active-agent-indicator"
            className="hidden items-center gap-1 whitespace-nowrap rounded-full border border-cream/10 bg-cream/[0.04] px-2 py-[2px] font-mono text-[8px] uppercase tracking-[0.1em] text-cream/90 md:inline-flex"
            title={`Executing agent ${activeAgentNum}: ${activeAgent.name}`}
          >
            <span
              style={{ backgroundColor: activeAgent.color }}
              className={`h-1.5 w-1.5 rounded-full ${paused ? "" : "live-dot"}`}
            />
            <span className="text-muted">{activeAgentNum}</span>
            <span className="font-semibold">{activeAgent.name}</span>
          </div>
        )}

        {/* Pause / Resume */}
        <button
          type="button"
          onClick={togglePause}
          disabled={!enabled}
          aria-label={paused ? "Resume agents" : "Pause agents"}
          title={paused ? "Resume swarm" : "Pause swarm"}
          className="flex h-7 w-7 items-center justify-center rounded-full border border-cream/10 text-cream/80 transition hover:border-cream/30 hover:text-cream disabled:opacity-35 sm:h-6 sm:w-6"
        >
          {paused ? <Play className="h-3 w-3 sm:h-2.5 sm:w-2.5" /> : <Pause className="h-3 w-3 sm:h-2.5 sm:w-2.5" />}
        </button>

        {/* Auto-scroll showcase toggle */}
        <button
          type="button"
          onClick={toggleAutoScroll}
          aria-pressed={autoScroll}
          title={
            autoScroll
              ? "Stop auto-scroll"
              : "Auto-scroll through the portfolio with the agents"
          }
          className={`flex h-7 items-center gap-1 whitespace-nowrap rounded-full border px-2 font-mono text-[8.5px] uppercase tracking-[0.08em] transition sm:h-6 sm:px-2.5 sm:text-[9px] sm:tracking-[0.1em] ${
            autoScroll
              ? "border-accent/60 bg-accent/20 text-accent"
              : "border-cream/15 bg-transparent text-cream/80 hover:border-cream/35 hover:text-cream"
          }`}
        >
          <ArrowDown
            className={`h-2.5 w-2.5 ${autoScroll ? "animate-bounce" : ""}`}
          />
          <span className="hidden sm:inline">
            {autoScroll ? "SCROLLING" : "AUTO SCROLL"}
          </span>
          <span className="inline sm:hidden">AUTO</span>
        </button>

        {/* AGENTS ON / OFF toggle */}
        <button
          type="button"
          onClick={toggleAgents}
          aria-pressed={enabled}
          className={`flex h-7 items-center gap-1 whitespace-nowrap rounded-full border px-2 font-mono text-[8.5px] uppercase tracking-[0.08em] transition sm:h-6 sm:px-2.5 sm:text-[9px] sm:tracking-[0.1em] ${
            enabled
              ? "border-cream/20 bg-cream/10 text-cream hover:bg-cream/15"
              : "border-cream/15 bg-transparent text-muted hover:text-cream"
          }`}
        >
          <Power className="h-2.5 w-2.5" />
          <span className="hidden sm:inline">{enabled ? "AGENTS ON" : "AGENTS OFF"}</span>
          <span className="inline sm:hidden">{enabled ? "ON" : "OFF"}</span>
        </button>

        {/* Red STOP pill */}
        <button
          type="button"
          onClick={stopSwarm}
          aria-label="Stop agent swarm and show all content"
          className="flex h-7 items-center gap-1 whitespace-nowrap rounded-full bg-accent px-2.5 font-mono text-[8.5px] font-semibold uppercase tracking-[0.08em] text-canvas transition hover:brightness-110 active:scale-95 sm:h-6 sm:px-3 sm:text-[9px] sm:tracking-[0.1em]"
        >
          <Square className="h-2 w-2 fill-current" />
          <span>STOP</span>
        </button>
      </div>
    </>
  );
}
