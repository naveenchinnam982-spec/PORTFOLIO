"use client";

import React, { useEffect, useRef, useState } from "react";

interface IntroVideoOverlayProps {
  onStartReveal: () => void;
  onComplete: () => void;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  hue: number;
  size: number;
  drag: number;
  mode: "burst" | "vortex";
  angle: number;
  radius: number;
  angVel: number;
}

interface Star {
  x: number;
  y: number;
  r: number;
  alpha: number;
  twinkleSpeed: number;
  phase: number;
}

const NEON_COLORS = [
  "#00F5FF", // electric cyan
  "#FF2E93", // neon magenta
  "#FFD166", // radiant gold
  "#9B5DE5", // vivid purple
  "#FF6B4A", // warm coral
  "#38BDF8", // sky neon
  "#4ADE80", // mint spark
];

const TOTAL_MS = 3400;
const COUNT_END_MS = 1650;
const BURST_MS = 1700;
const VORTEX_START_MS = 2300;
const FADE_START_MS = 2950;

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutQuad(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/**
 * Realistic Canvas 2D cinematic intro inspired by naveen_chinnam_intro_v2.mp4:
 * - No name text displayed anywhere (pure visual animation per user request)
 * - Counter-rotating neon rainbow orbital rings counting 0% → 100%
 * - High-DPI explosive rainbow spark burst with motion streaks & additive bloom
 * - Swirling luminous vortex finale fading seamlessly straight into the live portfolio
 */
export function IntroVideoOverlay({
  onStartReveal,
  onComplete,
}: IntroVideoOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const doneRef = useRef(false);
  const revealTriggeredRef = useRef(false);
  const completeTimerRef = useRef<number | null>(null);
  const [fading, setFading] = useState(false);

  const finishIntro = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    if (!revealTriggeredRef.current) {
      revealTriggeredRef.current = true;
      onStartReveal();
    }
    setFading(true);
    if (completeTimerRef.current !== null) {
      window.clearTimeout(completeTimerRef.current);
    }
    completeTimerRef.current = window.setTimeout(() => {
      completeTimerRef.current = null;
      onComplete();
    }, 360);
  };

  useEffect(() => {
    // Hard wall-clock failsafe: guarantees the intro ALWAYS exits even if rAF is throttled/paused
    const hardTimeout = window.setTimeout(() => {
      finishIntro();
    }, TOTAL_MS + 450);

    const canvas = canvasRef.current;
    if (!canvas) {
      finishIntro();
      return () => {
        window.clearTimeout(hardTimeout);
        if (completeTimerRef.current !== null) {
          window.clearTimeout(completeTimerRef.current);
        }
      };
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      finishIntro();
      return () => {
        window.clearTimeout(hardTimeout);
        if (completeTimerRef.current !== null) {
          window.clearTimeout(completeTimerRef.current);
        }
      };
    }

    let width = Math.max(window.innerWidth || 0, 320);
    let height = Math.max(window.innerHeight || 0, 480);
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = Math.max(window.innerWidth || 0, 320);
      height = Math.max(window.innerHeight || 0, 480);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    // Subtle deep-space cosmic starfield
    const starCount = width < 768 ? 70 : 120;
    const stars: Star[] = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.6 + Math.random() * 1.4,
      alpha: 0.15 + Math.random() * 0.55,
      twinkleSpeed: 1.2 + Math.random() * 2.5,
      phase: Math.random() * Math.PI * 2,
    }));

    const sparks: Spark[] = [];
    let burstSpawned = false;
    let vortexSpawned = false;
    const sparkCount = width < 768 ? 190 : 300;
    const hues = [188, 330, 42, 272, 14, 200, 145];

    const spawnBurst = (cx: number, cy: number) => {
      for (let i = 0; i < sparkCount; i++) {
        const ang = (i / sparkCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.08;
        const speed = 130 + Math.pow(Math.random(), 0.7) * (Math.min(width, height) * 0.95);
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed,
          life: 0,
          maxLife: 0.9 + Math.random() * 0.95,
          hue: hues[i % hues.length] + (Math.random() - 0.5) * 18,
          size: 1.2 + Math.random() * 2.4,
          drag: 0.94 + Math.random() * 0.032,
          mode: "burst",
          angle: ang,
          radius: 0,
          angVel: 0,
        });
      }
    };

    const spawnVortex = (cx: number, cy: number) => {
      const count = width < 768 ? 110 : 180;
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const rad = 24 + Math.random() * Math.min(width, height) * 0.34;
        sparks.push({
          x: cx + Math.cos(ang) * rad,
          y: cy + Math.sin(ang) * rad,
          vx: 0,
          vy: 0,
          life: 0,
          maxLife: 1.2 + Math.random() * 0.6,
          hue: hues[i % hues.length],
          size: 1.4 + Math.random() * 2.2,
          drag: 1,
          mode: "vortex",
          angle: ang,
          radius: rad,
          angVel: (1.4 + Math.random() * 2.2) * (i % 2 === 0 ? 1 : -0.65),
        });
      }
    };

    const startTime = performance.now();
    let lastTime = startTime;
    let rafId = 0;

    const drawOrbitalRing = (
      cx: number,
      cy: number,
      radius: number,
      startAngle: number,
      arcLen: number,
      lineWidth: number,
      colorA: string,
      colorB: string,
      alpha: number
    ) => {
      const grad = ctx.createLinearGradient(
        cx + Math.cos(startAngle) * radius,
        cy + Math.sin(startAngle) * radius,
        cx + Math.cos(startAngle + arcLen) * radius,
        cy + Math.sin(startAngle + arcLen) * radius
      );
      grad.addColorStop(0, "rgba(0,0,0,0)");
      grad.addColorStop(0.55, colorA);
      grad.addColorStop(1, colorB);

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = grad;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = "round";
      ctx.shadowColor = colorB;
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, startAngle, startAngle + arcLen);
      ctx.stroke();

      // Glowing comet head at arc tip
      const hx = cx + Math.cos(startAngle + arcLen) * radius;
      const hy = cy + Math.sin(startAngle + arcLen) * radius;
      ctx.fillStyle = "#FFFFFF";
      ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.arc(hx, hy, lineWidth * 0.72, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const tick = (now: number) => {
      if (doneRef.current) return;

      try {
        const elapsedMs = now - startTime;
        const dt = Math.min(Math.max((now - lastTime) / 1000, 0.001), 0.05);
        lastTime = now;
        const tSec = elapsedMs / 1000;
        const cx = width * 0.5;
        const cy = height * 0.5;

        // Soft motion-persistence trail clear
        ctx.globalCompositeOperation = "source-over";
        ctx.fillStyle = elapsedMs > BURST_MS ? "rgba(3, 2, 6, 0.24)" : "rgba(3, 2, 6, 0.45)";
        ctx.fillRect(0, 0, width, height);

        // Subtle atmospheric radial nebula glow behind rings
        const glowR = Math.max(24, Math.min(width, height) * 0.52);
        const baseGlow = ctx.createRadialGradient(cx, cy, 8, cx, cy, glowR);
        baseGlow.addColorStop(0, "rgba(155, 93, 229, 0.14)");
        baseGlow.addColorStop(0.45, "rgba(255, 46, 147, 0.06)");
        baseGlow.addColorStop(1, "rgba(3, 2, 6, 0)");
        ctx.fillStyle = baseGlow;
        ctx.fillRect(0, 0, width, height);

        // Twinkling starfield
        for (const s of stars) {
          const twinkle = 0.55 + 0.45 * Math.sin(tSec * s.twinkleSpeed + s.phase);
          ctx.fillStyle = `rgba(240, 244, 255, ${(s.alpha * twinkle).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }

        // ──────────────────────────────────────────────
        // SCENE 1 (0–1.7 s): Neon Rainbow Multi-Ring Loader (0% → 100%)
        // ──────────────────────────────────────────────
        if (elapsedMs < BURST_MS + 180) {
          const loadT = clamp(elapsedMs / COUNT_END_MS, 0, 1);
          const pct = Math.round(easeInOutQuad(loadT) * 100);
          const implosion =
            elapsedMs > COUNT_END_MS
              ? 1 - easeOutCubic(clamp((elapsedMs - COUNT_END_MS) / 180, 0, 1)) * 0.45
              : 1;
          const ringAlpha =
            elapsedMs > COUNT_END_MS
              ? clamp(1 - (elapsedMs - COUNT_END_MS) / 200, 0, 1)
              : clamp(elapsedMs / 220, 0, 1);
          const baseR = Math.max(
            42,
            Math.min(width, height) * (width < 768 ? 0.24 : 0.16) * implosion
          );

          // Faint subtle track ring
          ctx.save();
          ctx.globalAlpha = 0.12 * ringAlpha;
          ctx.strokeStyle = "#FFFFFF";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(cx, cy, baseR, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();

          // 3 counter-rotating glowing neon rainbow rings
          drawOrbitalRing(cx, cy, baseR * 1.12, tSec * 2.5, Math.PI * 1.15, 2.8, "#00F5FF", "#9B5DE5", ringAlpha);
          drawOrbitalRing(cx, cy, baseR, -tSec * 3.1 + 1.2, Math.PI * 0.95, 3.2, "#FF2E93", "#FFD166", ringAlpha);
          drawOrbitalRing(cx, cy, baseR * 0.87, tSec * 3.8 + 2.6, Math.PI * 0.85, 2.2, "#38BDF8", "#4ADE80", ringAlpha);

          // Crisp percentage counter (NO name text!)
          ctx.save();
          ctx.globalAlpha = ringAlpha;
          ctx.fillStyle = "#FFFFFF";
          ctx.shadowColor = "rgba(0, 245, 255, 0.55)";
          ctx.shadowBlur = 18;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          const fontSize = Math.round(Math.max(32, baseR * 0.5));
          ctx.font = `700 ${fontSize}px "Inter", system-ui, sans-serif`;
          ctx.fillText(`${pct}%`, cx, cy - 6);

          ctx.shadowBlur = 0;
          ctx.fillStyle = "rgba(242, 239, 233, 0.58)";
          ctx.font = `600 ${Math.round(Math.max(9, baseR * 0.088))}px "JetBrains Mono", monospace`;
          ctx.fillText("L O A D I N G", cx, cy + fontSize * 0.56);
          ctx.restore();
        }

        // Trigger high-energy rainbow spark burst
        if (!burstSpawned && elapsedMs >= BURST_MS) {
          burstSpawned = true;
          spawnBurst(cx, cy);
        }

        // Trigger swirling neon orbital aurora vortex
        if (!vortexSpawned && elapsedMs >= VORTEX_START_MS) {
          vortexSpawned = true;
          spawnVortex(cx, cy);
        }

        // Core plasma flash right on burst
        if (elapsedMs >= BURST_MS && elapsedMs < BURST_MS + 380) {
          const fT = (elapsedMs - BURST_MS) / 380;
          const flashR = Math.max(20, Math.min(width, height) * (0.08 + easeOutCubic(fT) * 0.52));
          const fAlpha = (1 - fT) * 0.85;
          const fg = ctx.createRadialGradient(cx, cy, 0, cx, cy, flashR);
          fg.addColorStop(0, `rgba(255, 255, 255, ${fAlpha.toFixed(3)})`);
          fg.addColorStop(0.32, `rgba(255, 110, 180, ${(fAlpha * 0.55).toFixed(3)})`);
          fg.addColorStop(0.68, `rgba(0, 245, 255, ${(fAlpha * 0.25).toFixed(3)})`);
          fg.addColorStop(1, "rgba(0, 0, 0, 0)");
          ctx.globalCompositeOperation = "lighter";
          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.arc(cx, cy, flashR, 0, Math.PI * 2);
          ctx.fill();
        }

        // Smooth expanding shockwave ring during finale
        if (elapsedMs >= VORTEX_START_MS) {
          const vT = clamp((elapsedMs - VORTEX_START_MS) / 1000, 0, 1);
          const ringR = Math.max(30, Math.min(width, height) * (0.1 + easeOutCubic(vT) * 0.72));
          const rAlpha = Math.sin(vT * Math.PI) * 0.45;
          drawOrbitalRing(cx, cy, ringR * 0.58, tSec * 2.1, Math.PI * 1.6, 2.2, NEON_COLORS[0], NEON_COLORS[1], rAlpha);
          drawOrbitalRing(cx, cy, ringR * 0.72, -tSec * 1.7 + 1.0, Math.PI * 1.4, 1.8, NEON_COLORS[2], NEON_COLORS[3], rAlpha * 0.85);
        }

        // Render additive glowing spark particles with velocity motion streaks
        ctx.globalCompositeOperation = "lighter";
        for (let i = sparks.length - 1; i >= 0; i--) {
          const sp = sparks[i];
          sp.life += dt;
          if (sp.life >= sp.maxLife) {
            sparks.splice(i, 1);
            continue;
          }
          const lifeT = sp.life / sp.maxLife;
          const alpha = (1 - lifeT) * (lifeT < 0.1 ? lifeT / 0.1 : 1);

          if (sp.mode === "burst") {
            const prevX = sp.x;
            const prevY = sp.y;
            sp.vx *= sp.drag;
            sp.vy *= sp.drag;
            sp.vy += 42 * dt;
            sp.x += sp.vx * dt;
            sp.y += sp.vy * dt;

            ctx.strokeStyle = `hsla(${sp.hue}, 100%, 66%, ${(alpha * 0.92).toFixed(3)})`;
            ctx.lineWidth = Math.max(0.5, sp.size * (1 - lifeT * 0.5));
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(prevX, prevY);
            ctx.lineTo(sp.x, sp.y);
            ctx.stroke();

            ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * 0.95).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(sp.x, sp.y, Math.max(0.5, sp.size * 0.58), 0, Math.PI * 2);
            ctx.fill();
          } else {
            const prevX = sp.x;
            const prevY = sp.y;
            sp.angle += sp.angVel * dt;
            sp.radius += Math.min(width, height) * 0.04 * dt * (1 - lifeT);
            sp.x = cx + Math.cos(sp.angle) * sp.radius;
            sp.y = cy + Math.sin(sp.angle) * sp.radius * 0.66;

            ctx.strokeStyle = `hsla(${sp.hue}, 100%, 70%, ${(alpha * 0.8).toFixed(3)})`;
            ctx.lineWidth = Math.max(0.5, sp.size * 0.95);
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(prevX, prevY);
            ctx.lineTo(sp.x, sp.y);
            ctx.stroke();
          }
        }

        // Smooth handoff straight into live portfolio
        if (!revealTriggeredRef.current && elapsedMs >= FADE_START_MS - 120) {
          revealTriggeredRef.current = true;
          onStartReveal();
        }
        if (elapsedMs >= FADE_START_MS) {
          setFading(true);
        }
        if (elapsedMs >= TOTAL_MS) {
          finishIntro();
          return;
        }
      } catch {
        // Never trap the visitor on the intro screen if any canvas call fails
        finishIntro();
        return;
      }

      if (!doneRef.current) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      window.clearTimeout(hardTimeout);
      if (completeTimerRef.current !== null) {
        window.clearTimeout(completeTimerRef.current);
        completeTimerRef.current = null;
      }
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      role="status"
      aria-label="Loading animation"
      className={`intro-overlay-failsafe fixed inset-0 z-[95] flex h-[100dvh] w-full items-center justify-center bg-[#030206] transition-opacity duration-300 ${
        fading ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />

      <button
        type="button"
        onClick={finishIntro}
        className="pointer-events-auto fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-5 z-[96] rounded-full border border-white/25 bg-black/60 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-white/85 backdrop-blur-md transition hover:border-white/50 hover:text-white active:scale-95 sm:bottom-6 sm:right-6 sm:py-1.5"
      >
        SKIP INTRO
      </button>
    </div>
  );
}
