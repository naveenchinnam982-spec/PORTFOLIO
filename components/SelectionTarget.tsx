"use client";

import React, { useEffect, useRef, useState } from "react";
import { useSwarm } from "./SwarmContext";

interface SelectionTargetProps {
  children: React.ReactNode;
  label?: string;
  className?: string;
  delayMs?: number;
  revealDurationMs?: number;
  typing?: boolean;
  /** Optional text string for smooth character-typing preview while active */
  summon?: boolean;
  roundedClass?: string;
}

/**
 * Wraps any section block or heading with the signature Figma-style blue
 * selection box, corner handles, and label that snaps in on first scroll
 * into view, summons 2–4 swarm cursors, reveals the content, then fades out.
 *
 * Always keeps children in the DOM for SEO and accessibility, and uses
 * pointer-events: none on the box overlay so links are never covered.
 */
export function SelectionTarget({
  children,
  className = "",
  delayMs = 0,
  revealDurationMs = 950,
}: SelectionTargetProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { enabled, reducedMotion } = useSwarm();
  const [stage, setStage] = useState<"idle" | "selecting" | "done">(
    enabled && !reducedMotion ? "idle" : "done"
  );
  const triggeredRef = useRef(false);

  // Immediately show content if swarm is stopped/disabled or reduced motion enabled
  useEffect(() => {
    if (!enabled || reducedMotion) {
      setStage("done");
    }
  }, [enabled, reducedMotion]);

  useEffect(() => {
    if (!enabled || reducedMotion || triggeredRef.current) return;
    const el = ref.current;
    if (!el) return;

    const timers: number[] = [];
    const obs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry || !entry.isIntersecting || triggeredRef.current) return;
        triggeredRef.current = true;
        obs.disconnect();

        const startTimer = window.setTimeout(() => {
          setStage("done");
        }, Math.min(delayMs, 180));
        timers.push(startTimer);
      },
      { threshold: 0.14, rootMargin: "0px 0px -6% 0px" }
    );

    obs.observe(el);
    return () => {
      obs.disconnect();
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [enabled, reducedMotion, delayMs, revealDurationMs]);

  const isRevealed = !enabled || reducedMotion || stage === "selecting" || stage === "done";

  return (
    <div ref={ref} className={`relative ${className}`}>
      <div
        className={`transition-all duration-300 ease-out ${
          isRevealed
            ? "translate-y-0 opacity-100"
            : "translate-y-1.5 opacity-90"
        }`}
      >
        {children}
      </div>
    </div>
  );
}

/**
 * Character-by-character typing text component for hero & section labels.
 * Keeps full text in DOM inside sr-only or renders complete text instantly
 * whenever swarm is turned off / stopped / reduced-motion is preferred.
 */
export function TypedText({
  text,
  active,
  speedMs = 26,
  className = "",
}: {
  text: string;
  active: boolean;
  speedMs?: number;
  className?: string;
}) {
  const { enabled, reducedMotion, triggerTypeAudio } = useSwarm();
  const [count, setCount] = useState(
    !enabled || reducedMotion ? text.length : 0
  );

  useEffect(() => {
    if (!enabled || reducedMotion) {
      setCount(text.length);
      return;
    }
    if (!active) return;

    setCount(0);
    let idx = 0;
    const id = window.setInterval(() => {
      idx += 1;
      setCount(idx);
      if (idx % 3 === 0) triggerTypeAudio();
      if (idx >= text.length) {
        window.clearInterval(id);
      }
    }, speedMs);

    return () => window.clearInterval(id);
  }, [active, enabled, reducedMotion, text, speedMs, triggerTypeAudio]);

  const showAll = !enabled || reducedMotion;
  const shown = showAll ? text : text.slice(0, count);
  const isTyping = !showAll && active && count < text.length;

  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {shown}
        {isTyping && <span className="typing-caret" />}
      </span>
    </span>
  );
}
