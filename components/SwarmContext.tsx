"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { playSnapSound, playTypeTick } from "@/lib/sound";

export type IntroPhase =
  | "boot"
  | "enter"
  | "wireframe"
  | "materialize"
  | "typing"
  | "idle";

export interface CursorTask {
  agentIndices: number[];
  targets: Array<{ x: number; y: number }>;
  expiresAt: number;
  label?: string;
}

interface SwarmContextValue {
  enabled: boolean;
  stopped: boolean;
  paused: boolean;
  autoScroll: boolean;
  muted: boolean;
  isMobile: boolean;
  reducedMotion: boolean;
  introPhase: IntroPhase;
  introComplete: boolean;
  introVideoActive: boolean;
  activeSection: string;
  contactFocused: boolean;
  agentCount: number;
  activeAgentIndex: number;
  setActiveAgentIndex: (idx: number) => void;
  toggleAgents: () => void;
  togglePause: () => void;
  toggleAutoScroll: () => void;
  stopSwarm: () => void;
  toggleMute: () => void;
  setActiveSection: (id: string) => void;
  setContactFocused: (focused: boolean) => void;
  summonAgents: (targets: Array<{ x: number; y: number }>, durationMs?: number) => void;
  pendingTasksRef: React.MutableRefObject<CursorTask[]>;
  unbuiltInViewRef: React.MutableRefObject<number>;
  triggerSnapAudio: () => void;
  triggerTypeAudio: () => void;
  resetAndReplay: () => void;
  startHeroReveal: () => void;
  finishIntroVideo: () => void;
  replayIntroVideo: () => void;
}

const SwarmContext = createContext<SwarmContextValue | null>(null);

export function useSwarm() {
  const ctx = useContext(SwarmContext);
  if (!ctx) throw new Error("useSwarm must be used within SwarmProvider");
  return ctx;
}

export function SwarmProvider({ children }: { children: React.ReactNode }) {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [stopped, setStopped] = useState(false);
  const [paused, setPaused] = useState(false);
  const [autoScroll, setAutoScroll] = useState(false);
  const [muted, setMuted] = useState(true);
  const [introPhase, setIntroPhase] = useState<IntroPhase>("boot");
  const [activeSection, setActiveSection] = useState("home");
  const [contactFocused, setContactFocused] = useState(false);
  const [activeAgentIndex, setActiveAgentIndex] = useState(0);
  const [introVideoActive, setIntroVideoActive] = useState(true);
  const [heroStarted, setHeroStarted] = useState(false);
  const [replaySeed, setReplaySeed] = useState(0);

  const pendingTasksRef = useRef<CursorTask[]>([]);
  const unbuiltInViewRef = useRef(0);
  const mutedRef = useRef(true);
  const bgMusicRef = useRef<HTMLAudioElement | null>(null);
  const nextAgentCursorRef = useRef(0);
  const introPlayedRef = useRef(false);
  const introDismissedRef = useRef(false);
  const lastReplaySeedRef = useRef(0);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  // Background song from uploaded video — stays strictly silent until user clicks Unmute!
  useEffect(() => {
    if (typeof window === "undefined") return;
    const audio = new Audio("/bg-music_hq.mp3");
    audio.loop = true;
    audio.volume = 0.92;
    audio.preload = "auto";
    bgMusicRef.current = audio;

    return () => {
      audio.pause();
      bgMusicRef.current = null;
    };
  }, []);

  // Always start fresh at the very top (disable browser scroll restoration!)
  useEffect(() => {
    if (typeof window !== "undefined") {
      if ("scrollRestoration" in window.history) {
        window.history.scrollRestoration = "manual";
      }
      window.scrollTo(0, 0);
    }
  }, []);

  // Detect mobile viewport and prefers-reduced-motion
  useEffect(() => {
    const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mqMobile = window.matchMedia("(max-width: 767px)");

    const applyMotion = () => {
      const rm = mqMotion.matches;
      setReducedMotion(rm);
      if (rm) {
        setEnabled(false);
        setStopped(true);
        introDismissedRef.current = true;
        setIntroVideoActive(false);
        setHeroStarted(true);
        setIntroPhase("idle");
      } else if (!introDismissedRef.current) {
        // Show the quick intro only once on first load; never re-open it if media query fires again
        setIntroVideoActive(true);
      }
    };
    const applyMobile = () => setIsMobile(mqMobile.matches);

    applyMotion();
    applyMobile();

    mqMotion.addEventListener("change", applyMotion);
    mqMobile.addEventListener("change", applyMobile);
    return () => {
      mqMotion.removeEventListener("change", applyMotion);
      mqMobile.removeEventListener("change", applyMobile);
    };
  }, []);

  // Exact reference PORTFOLIO.mp4 4-second live agent build choreography:
  // 0.0-0.65s: enter (empty dark canvas, 12 cursors sweep in with motion blur streaks)
  // 0.65-1.55s: wireframe (all blue selection boxes draw simultaneously + name highlighted)
  // 1.55-2.45s: materialize (giant PORTFOLIO, portrait cutout, name snap inside boxes)
  // 2.45-3.45s: typing (role, bio inside Lint·typing box, CTA, metadata, count-up stats)
  // 3.45s+: idle (boxes dissolve cleanly, agents wander lively with mouse/click response)
  useEffect(() => {
    if (!enabled || reducedMotion) {
      setIntroPhase("idle");
      return;
    }
    if (!heroStarted) {
      setIntroPhase("boot");
      return;
    }

    // Never replay the 4s intro when simply toggling AGENTS ON after STOP
    const isExplicitReplay = replaySeed !== lastReplaySeedRef.current;
    if (isExplicitReplay) {
      lastReplaySeedRef.current = replaySeed;
      introPlayedRef.current = false;
    }
    if (introPlayedRef.current) {
      setIntroPhase("idle");
      return;
    }
    introPlayedRef.current = true;

    setIntroPhase("enter");
    const timers = [
      window.setTimeout(() => {
        setIntroPhase("wireframe");
        if (!mutedRef.current) playSnapSound();
      }, 650),
      window.setTimeout(() => {
        setIntroPhase("materialize");
        if (!mutedRef.current) playSnapSound();
      }, 1550),
      window.setTimeout(() => {
        setIntroPhase("typing");
        if (!mutedRef.current) playTypeTick();
      }, 2450),
      window.setTimeout(() => {
        setIntroPhase("idle");
        if (window.scrollY < 40) {
          setAutoScroll(true);
        }
      }, 3450),
    ];

    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [enabled, reducedMotion, heroStarted, replaySeed]);

  const toggleAgents = useCallback(() => {
    setStopped(false);
    setEnabled((prev) => {
      const next = !prev;
      if (!next) {
        setIntroPhase("idle");
        setPaused(false);
        setAutoScroll(false);
        setActiveAgentIndex(0);
        pendingTasksRef.current = [];
      } else {
        if (reducedMotion) return false;
        setPaused(false);
        setActiveAgentIndex(0);
        setIntroPhase("idle");
        setHeroStarted(true);
      }
      return next;
    });
  }, [reducedMotion]);

  const stopSwarm = useCallback(() => {
    setStopped(true);
    setEnabled(false);
    setPaused(false);
    setAutoScroll(false);
    setActiveAgentIndex(0);
    setIntroPhase("idle");
    pendingTasksRef.current = [];
  }, []);

  const togglePause = useCallback(() => {
    if (!enabled) return;
    setPaused((p) => {
      const next = !p;
      if (next) setAutoScroll(false);
      return next;
    });
  }, [enabled]);

  const toggleAutoScroll = useCallback(() => {
    if (reducedMotion) return;
    setAutoScroll((prev) => {
      const next = !prev;
      if (next) {
        setPaused(false);
        const maxScroll =
          document.documentElement.scrollHeight - window.innerHeight;
        if (window.scrollY >= maxScroll - 24) {
          window.scrollTo({ top: 0, behavior: "auto" });
        }
      }
      return next;
    });
  }, [reducedMotion]);

  // Smooth cinematic auto-scroll showcase (stops automatically on user interaction or bottom)
  useEffect(() => {
    if (!autoScroll || paused || reducedMotion) return;

    let rafId = 0;
    let last = performance.now();
    // Smart synchronized auto-scroll:
    // - Holds steady when agents are actively dragging unbuilt lines in the current view
    // - Smoothly glides down (165 px/s) once the visible lines are built to bring in the next section!
    const glideSpeedPxPerSec = 165;

    const cancelOnUserScroll = () => setAutoScroll(false);
    window.addEventListener("wheel", cancelOnUserScroll, { passive: true });
    window.addEventListener("touchmove", cancelOnUserScroll, { passive: true });
    window.addEventListener("keydown", cancelOnUserScroll, { passive: true });

    const step = (now: number) => {
      if (document.hidden) {
        last = now;
        rafId = requestAnimationFrame(step);
        return;
      }
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      if (window.scrollY >= maxScroll - 4) {
        setAutoScroll(false);
        return;
      }
      // Pause scrolling while agents actively drag visible lines; glide gently right after!
      const speed = unbuiltInViewRef.current > 0 ? 0 : glideSpeedPxPerSec;
      if (speed > 0) {
        window.scrollBy(0, speed * dt);
      }
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("wheel", cancelOnUserScroll);
      window.removeEventListener("touchmove", cancelOnUserScroll);
      window.removeEventListener("keydown", cancelOnUserScroll);
    };
  }, [autoScroll, paused, reducedMotion]);

  const toggleMute = useCallback(() => {
    const nextMuted = !mutedRef.current;
    mutedRef.current = nextMuted;
    setMuted(nextMuted);

    // Call audio play/pause synchronously in click handler for iOS Safari & Android Chrome
    const music = bgMusicRef.current;
    if (!nextMuted) {
      if (music) {
        music.currentTime = music.currentTime || 0;
        music.play().catch(() => {});
      }
      playSnapSound();
    } else if (music) {
      music.pause();
    }
  }, []);

  const triggerSnapAudio = useCallback(() => {
    if (!mutedRef.current && enabled) playSnapSound();
  }, [enabled]);

  const triggerTypeAudio = useCallback(() => {
    if (!mutedRef.current && enabled) playTypeTick();
  }, [enabled]);

  const summonAgents = useCallback(
    (targets: Array<{ x: number; y: number }>, durationMs = 1150) => {
      if (!enabled || paused || reducedMotion || targets.length === 0) return;
      const count = isMobile ? 4 : 12;
      const picked: number[] = [];
      const maxToSummon = Math.min(targets.length, isMobile ? 2 : 4);
      for (let i = 0; i < maxToSummon; i++) {
        const idx = (nextAgentCursorRef.current + i) % count;
        picked.push(idx);
      }
      nextAgentCursorRef.current = (nextAgentCursorRef.current + maxToSummon) % count;

      pendingTasksRef.current.push({
        agentIndices: picked,
        targets: targets.slice(0, maxToSummon),
        expiresAt: performance.now() + durationMs,
      });
    },
    [enabled, paused, reducedMotion, isMobile]
  );

  const resetAndReplay = useCallback(() => {
    if (reducedMotion) return;
    setStopped(false);
    setEnabled(true);
    setPaused(false);
    setReplaySeed((s) => s + 1);
  }, [reducedMotion]);

  // Global watchdog: never allow the intro curtain to stay stuck covering the portfolio
  useEffect(() => {
    if (!introVideoActive) return;
    const watchdog = window.setTimeout(() => {
      introDismissedRef.current = true;
      setHeroStarted(true);
      setIntroVideoActive(false);
    }, 5200);
    return () => window.clearTimeout(watchdog);
  }, [introVideoActive]);

  const startHeroReveal = useCallback(() => {
    if (typeof window !== "undefined" && window.scrollY > 40) {
      setHeroStarted(true);
      return;
    }
    if (typeof window !== "undefined") {
      window.scrollTo(0, 0);
    }
    setHeroStarted(true);
  }, []);

  const finishIntroVideo = useCallback(() => {
    introDismissedRef.current = true;
    setHeroStarted(true);
    setIntroVideoActive(false);
  }, []);

  const replayIntroVideo = useCallback(() => {
    if (reducedMotion) return;
    setAutoScroll(false);
    setPaused(false);
    try {
      sessionStorage.removeItem("naveen_studio_intro_v3");
    } catch {
      // ignore storage errors
    }
    if (typeof window !== "undefined") {
      window.scrollTo(0, 0);
    }
    introPlayedRef.current = false;
    introDismissedRef.current = false;
    setHeroStarted(false);
    setIntroPhase("boot");
    setIntroVideoActive(true);
  }, [reducedMotion]);

  const agentCount = 12;
  const introComplete = introPhase === "idle" || !enabled;

  return (
    <SwarmContext.Provider
      value={{
        enabled,
        stopped,
        paused,
        autoScroll,
        muted,
        isMobile,
        reducedMotion,
        introPhase,
        introComplete,
        introVideoActive,
        activeSection,
        contactFocused,
        agentCount,
        activeAgentIndex,
        setActiveAgentIndex,
        toggleAgents,
        togglePause,
        toggleAutoScroll,
        stopSwarm,
        toggleMute,
        setActiveSection,
        setContactFocused,
        summonAgents,
        pendingTasksRef,
        unbuiltInViewRef,
        triggerSnapAudio,
        triggerTypeAudio,
        resetAndReplay,
        startHeroReveal,
        finishIntroVideo,
        replayIntroVideo,
      }}
    >
      {children}
    </SwarmContext.Provider>
  );
}
