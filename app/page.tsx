"use client";

import React, { useEffect } from "react";
import { notifyPortfolioVisitOnce } from "@/lib/notifyOwner";
import { SwarmProvider, useSwarm } from "@/components/SwarmContext";
import { GitHubSyncProvider } from "@/components/GitHubSyncContext";
import { SmoothScroll } from "@/components/SmoothScroll";
import { AgentSwarm } from "@/components/AgentSwarm";
import { FloatingNav } from "@/components/FloatingNav";
import { ControlBar } from "@/components/ControlBar";
import { IntroVideoOverlay } from "@/components/IntroVideoOverlay";
import { Hero } from "@/components/Hero";
import { SelectedWork } from "@/components/SelectedWork";
import { StackMarquee } from "@/components/StackMarquee";
import { TrackRecord } from "@/components/TrackRecord";
import { About } from "@/components/About";
import { Contact } from "@/components/Contact";

function PortfolioShell() {
  const {
    introVideoActive,
    reducedMotion,
    startHeroReveal,
    finishIntroVideo,
  } = useSwarm();

  useEffect(() => {
    notifyPortfolioVisitOnce();
  }, []);

  return (
    <div className="relative min-h-screen w-full max-w-full overflow-x-hidden">
      <FloatingNav />
      <main className="w-full max-w-full overflow-x-hidden">
        <Hero />
        <SelectedWork />
        <StackMarquee />
        <TrackRecord />
        <About />
      </main>
      <Contact />
      <AgentSwarm />
      {!introVideoActive && <ControlBar />}
      {introVideoActive && !reducedMotion && (
        <IntroVideoOverlay
          onStartReveal={startHeroReveal}
          onComplete={finishIntroVideo}
        />
      )}
    </div>
  );
}

export default function HomePage() {
  return (
    <GitHubSyncProvider>
      <SwarmProvider>
        <SmoothScroll>
          <PortfolioShell />
        </SmoothScroll>
      </SwarmProvider>
    </GitHubSyncProvider>
  );
}
