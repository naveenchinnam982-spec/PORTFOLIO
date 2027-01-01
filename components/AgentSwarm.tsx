"use client";

import React, { useEffect, useRef } from "react";
import { SWARM_AGENTS } from "@/data/content";
import { useSwarm } from "./SwarmContext";

interface BuildJob {
  el: HTMLElement;
  slot: number; // 0..3 active drag-box pool slot
  phase: "fly" | "drag";
  elapsedMs: number;
  flyMs: number;
  dragMs: number;
  startX: number;
  startY: number;
  ctrlX: number;
  ctrlY: number;
  left: number;
  top: number;
  width: number;
  height: number;
  label: string;
}

interface AgentState {
  x: number;
  y: number;
  rot: number;
  scale: number;
  speedFactor: number;
  job: BuildJob | null;
  // Unique continuous 2D organic drift parameters (never locked on a horizontal left-right stripe!)
  freqX: number;
  freqY: number;
  phaseX: number;
  phaseY: number;
  orbitAngle: number;
  orbitRadius: number;
  // Subtle smooth velocity tracking for natural pointer tilt
  vx: number;
  vy: number;
}

const BUILD_SELECTORS = [
  "#hero-title",
  "#hero-portrait",
  "#hero-name > p",
  "#hero-name h1 > span",
  "#hero-bio > p",
  "#hero-actions > p",
  "#hero-stats > div",
  "#work-header h2",
  "#work-header p",
  "#work article h3",
  "#work article > div > p",
  "#work article li",
  "#work article .flex-wrap span",
  "#work .grid > div > div > h4",
  "#stack-skills span.font-sans",
  "#experience-track h2",
  "#experience-track .font-display",
  "#experience-track h3",
  "#experience-track p",
  "#about h2",
  "#about > div > p",
  "#about h3",
  "#about dl > div",
  "#about ol li",
  "#about blockquote",
  "#contact h2",
  "#contact > div > div > p",
  "#site-footer span",
].join(", ");

const ENTRY_ORIGINS = [
  { x: -0.06, y: 0.16 },
  { x: -0.06, y: 0.44 },
  { x: 0.22, y: -0.06 },
  { x: 0.68, y: -0.06 },
  { x: 1.06, y: 0.28 },
  { x: -0.06, y: 0.72 },
  { x: 1.06, y: 0.18 },
  { x: 1.06, y: 0.56 },
  { x: 0.14, y: 1.06 },
  { x: 0.84, y: 1.06 },
  { x: 1.06, y: 0.80 },
  { x: 0.48, y: 1.06 },
];

// Clean, fast sequential drag-to-build selection boxes (no giant overlapping pile-ups!)
const BOX_POOL = 2;

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutQuad(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function getBounds(vw: number, vh: number) {
  const mobile = vw < 768;
  return {
    minX: mobile ? 8 : 14,
    maxX: mobile ? Math.max(24, vw - 76) : vw - 104,
    minY: mobile ? 12 : 18,
    maxY: mobile ? vh - 76 : vh - 82,
  };
}

function getTagLabel(agentId: string, el: HTMLElement): string {
  if (el.id === "hero-title") return `${agentId.toUpperCase()} · TITLE`;
  if (el.id === "hero-portrait") return `${agentId.toUpperCase()} · IMAGE`;
  if (el.tagName === "H1" || el.tagName === "H2" || el.tagName === "H3") {
    return `${agentId.toUpperCase()} · TITLE`;
  }
  if (el.tagName === "LI") {
    return `${agentId.toUpperCase()} · ITEM`;
  }
  if (el.tagName === "BLOCKQUOTE") {
    return `${agentId.toUpperCase()} · QUOTE`;
  }
  return `${agentId.toUpperCase()} · BUILD`;
}

export function AgentSwarm() {
  const {
    enabled,
    paused,
    reducedMotion,
    isMobile,
    introPhase,
    setActiveAgentIndex,
    unbuiltInViewRef,
  } = useSwarm();

  const containerRef = useRef<HTMLDivElement | null>(null);
  const cursorRefs = useRef<Array<HTMLDivElement | null>>([]);
  const arrowRefs = useRef<Array<SVGSVGElement | null>>([]);
  const pillRefs = useRef<Array<HTMLDivElement | null>>([]);
  const boxRefs = useRef<Array<HTMLDivElement | null>>([]);
  const boxFillRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const boxTagRefs = useRef<Array<HTMLSpanElement | null>>([]);

  const agentsRef = useRef<AgentState[]>([]);
  const phaseRef = useRef(introPhase);
  const pausedRef = useRef(paused);
  const isMobileRef = useRef(isMobile);
  const loopTokenRef = useRef(0);

  // Strict one-time tracking: once built, an element is NEVER hidden or dragged again!
  const hiddenSetRef = useRef<Set<HTMLElement>>(new Set());
  const builtSetRef = useRef<WeakSet<HTMLElement>>(new WeakSet());
  const inProgressSetRef = useRef<Set<HTMLElement>>(new Set());
  const boxUsedRef = useRef<boolean[]>([false, false, false, false]);
  const lastReportedRef = useRef(-1);
  const seqCursorRef = useRef(0);
  const dirtyRef = useRef(true);
  const pendingQueueRef = useRef<HTMLElement[]>([]);

  phaseRef.current = introPhase;
  pausedRef.current = paused;
  isMobileRef.current = isMobile;

  useEffect(() => {
    const revealAllImmediately = () => {
      hiddenSetRef.current.forEach((el) => {
        el.style.clipPath = "";
        el.style.opacity = "";
        builtSetRef.current.add(el);
      });
      hiddenSetRef.current.clear();
      inProgressSetRef.current.clear();
    };

    if (!enabled || reducedMotion) {
      revealAllImmediately();
      unbuiltInViewRef.current = 0;
      loopTokenRef.current += 1;
      return;
    }

    const token = ++loopTokenRef.current;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    dirtyRef.current = true;
    boxUsedRef.current = [false, false, false, false];
    lastReportedRef.current = -1;
    seqCursorRef.current = 0;

    // Collect & pre-hide ONLY unbuilt elements below the hero fold (plus Hero text if not yet built)
    // so when agents reach ANY element, it is truly EMPTY and drags into existence ONE TIME!
    const initBuildTargets = () => {
      const nodes = document.querySelectorAll<HTMLElement>(BUILD_SELECTORS);
      nodes.forEach((el) => {
        if (builtSetRef.current.has(el) || inProgressSetRef.current.has(el)) return;
        const r = el.getBoundingClientRect();
        if (r.width < 12 || r.height < 10) return;
        // Pre-hide unbuilt elements smoothly via clipPath so layout height stays 100% intact
        if (!hiddenSetRef.current.has(el)) {
          el.style.clipPath = "inset(0 100% 0 0)";
          hiddenSetRef.current.add(el);
        }
      });
    };

    if (agentsRef.current.length !== SWARM_AGENTS.length) {
      agentsRef.current = SWARM_AGENTS.map((_, i) => {
        const o = ENTRY_ORIGINS[i % ENTRY_ORIGINS.length];
        return {
          x: o.x * vw,
          y: o.y * vh,
          rot: 0,
          scale: 1,
          speedFactor: 0.98 + (i % 4) * 0.08,
          job: null,
          // Fast, lively distinct 2D curved paths across the full screen (no snail-speed drifting!)
          freqX: 0.62 + (i % 5) * 0.095 + (i % 2) * 0.055,
          freqY: 0.52 + ((i * 3) % 5) * 0.088 + ((i + 1) % 2) * 0.05,
          phaseX: i * 1.37 + 0.4,
          phaseY: i * 2.13 + 0.9,
          orbitAngle: (i / SWARM_AGENTS.length) * Math.PI * 2,
          orbitRadius: 78 + (i % 3) * 28,
          vx: 0,
          vy: 0,
        };
      });
    }

    initBuildTargets();

    const markDirty = () => {
      dirtyRef.current = true;
    };

    // Reveal any element that somehow scrolled ABOVE the viewport so user never sees blank content when scrolling up
    const revealScrolledPast = () => {
      const vhNow = window.innerHeight;
      hiddenSetRef.current.forEach((el) => {
        if (inProgressSetRef.current.has(el)) return;
        const r = el.getBoundingClientRect();
        if (r.bottom < -40) {
          el.style.clipPath = "";
          hiddenSetRef.current.delete(el);
          builtSetRef.current.add(el);
        } else if (r.top < vhNow * 0.14 && r.bottom > 0 && !inProgressSetRef.current.has(el)) {
          // Keep freshly visible top-edge lines queued first (fast catch-up!)
          dirtyRef.current = true;
        }
      });
    };

    const onScroll = () => {
      dirtyRef.current = true;
      revealScrolledPast();
    };

    const onResize = () => {
      dirtyRef.current = true;
      const b = getBounds(window.innerWidth, window.innerHeight);
      for (const a of agentsRef.current) {
        a.x = clamp(a.x, b.minX, b.maxX);
        a.y = clamp(a.y, b.minY, b.maxY);
      }
    };

    let mo: MutationObserver | null = null;
    if (typeof MutationObserver !== "undefined") {
      mo = new MutationObserver(() => {
        initBuildTargets();
        dirtyRef.current = true;
      });
      mo.observe(document.body, { childList: true, subtree: true });
    }

    let isTabHidden = document.hidden;
    let lastTime = performance.now();
    const onVisibilityChange = () => {
      isTabHidden = document.hidden;
      if (!isTabHidden) {
        lastTime = performance.now();
        dirtyRef.current = true;
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);

    const refreshQueue = (curVh: number, curVw: number) => {
      if (!dirtyRef.current) return;
      dirtyRef.current = false;

      const maxScroll = Math.max(0, document.documentElement.scrollHeight - curVh);
      const nearTop = window.scrollY < 140;
      const nearBottom = window.scrollY >= maxScroll - 32;
      // On the starting Hero page (and near footer), build the ENTIRE visible screen right away!
      const bottomCutoff = nearTop || nearBottom ? curVh - 4 : curVh * 0.78;

      const list: Array<{ el: HTMLElement; top: number; left: number }> = [];
      hiddenSetRef.current.forEach((el) => {
        if (builtSetRef.current.has(el) || inProgressSetRef.current.has(el)) return;
        const r = el.getBoundingClientRect();
        if (r.width < 12 || r.height < 10) return;
        // Wait until element enters the CLEAR viewing zone (above 74% viewport height — NEVER behind bottom ControlBar!)
        if (r.bottom < 12 || r.top > bottomCutoff) return;
        if (r.right < 0 || r.left > curVw) return;
        list.push({ el, top: r.top, left: r.left });
      });

      // Strict top-to-bottom, left-to-right build order inside current viewport!
      list.sort((a, b) => Math.round(a.top / 28) - Math.round(b.top / 28) || a.left - b.left);
      pendingQueueRef.current = list.map((item) => item.el);
      unbuiltInViewRef.current = pendingQueueRef.current.length + inProgressSetRef.current.size;
    };

    const claimFreeSlot = (): number => {
      const cap = isMobileRef.current ? 1 : BOX_POOL;
      for (let s = 0; s < cap; s++) {
        if (!boxUsedRef.current[s]) {
          boxUsedRef.current[s] = true;
          return s;
        }
      }
      return -1;
    };

    const makeCtrl = (sx: number, sy: number, ex: number, ey: number, sign: number, curVw: number, curVh: number) => {
      const dist = Math.hypot(ex - sx, ey - sy);
      const inv = dist > 1 ? 1 / dist : 0;
      const curve = clamp(dist * 0.14, 10, isMobileRef.current ? 30 : 62) * sign;
      const b = getBounds(curVw, curVh);
      return {
        cx: clamp((sx + ex) * 0.5 + -(ey - sy) * inv * curve, b.minX, b.maxX),
        cy: clamp((sy + ey) * 0.5 + (ex - sx) * inv * curve, b.minY, b.maxY),
      };
    };

    const startBuildJob = (agentIndex: number, el: HTMLElement, slot: number, curVw: number, curVh: number) => {
      const a = agentsRef.current[agentIndex];
      const r = el.getBoundingClientRect();
      const left = Math.max(6, r.left - 3);
      const top = Math.max(8, r.top - 2);
      const width = Math.min(curVw - left - 8, Math.max(24, r.width + 6));
      const height = Math.min(curVh - top - 16, Math.max(18, r.height + 4));

      const dist = Math.hypot(left - a.x, top - a.y);
      // Fast, crisp one-by-one drag-to-create timing right in the clear center viewing zone!
      const flyMs = Math.round(clamp(115 + dist * 0.14, 120, 210) / a.speedFactor);
      const dragMs = Math.round(clamp(200 + width * 0.22, 220, 360) / a.speedFactor);
      const ctrl = makeCtrl(a.x, a.y, left, top, agentIndex % 2 === 0 ? 1 : -1, curVw, curVh);

      inProgressSetRef.current.add(el);
      a.job = {
        el,
        slot,
        phase: "fly",
        elapsedMs: 0,
        flyMs,
        dragMs,
        startX: a.x,
        startY: a.y,
        ctrlX: ctrl.cx,
        ctrlY: ctrl.cy,
        left,
        top,
        width,
        height,
        label: getTagLabel(SWARM_AGENTS[agentIndex].id, el),
      };

      const container = containerRef.current;
      if (container) {
        container.setAttribute("data-active-index", String(agentIndex));
        container.setAttribute("data-active-agent", SWARM_AGENTS[agentIndex].name);
      }
      if (lastReportedRef.current !== agentIndex) {
        lastReportedRef.current = agentIndex;
        setActiveAgentIndex(agentIndex);
      }
    };

    const hideBoxSlot = (slot: number) => {
      const b = boxRefs.current[slot];
      if (b) b.style.opacity = "0";
    };

    let rafId = 0;
    let elapsedSec = 0;

    const tick = (now: number) => {
      if (loopTokenRef.current !== token) return;
      rafId = requestAnimationFrame(tick);

      if (isTabHidden || pausedRef.current) {
        lastTime = now;
        return;
      }

      const dtMs = Math.min(now - lastTime, 50);
      const dt = dtMs / 1000;
      lastTime = now;
      elapsedSec += dt;

      const curVw = window.innerWidth;
      const curVh = window.innerHeight;
      const phase = phaseRef.current;
      const bounds = getBounds(curVw, curVh);

      // Lookup round red ↗ email CTA for PORTFOLIO.mp4's iconic Contact finale orbit!
      let ctaCenter: { x: number; y: number } | null = null;
      const ctaEl = document.getElementById("contact-orbit-cta");
      if (ctaEl) {
        const cr = ctaEl.getBoundingClientRect();
        if (cr.top < curVh - 20 && cr.bottom > 20) {
          ctaCenter = { x: cr.left + cr.width * 0.5, y: cr.top + cr.height * 0.5 };
        }
      }

      // Portrait face keep-out center on Hero desktop
      let heroFace: { cx: number; cy: number; rx: number; ry: number } | null = null;
      if (window.scrollY < 320 && curVw >= 768) {
        const pEl = document.getElementById("hero-portrait");
        if (pEl) {
          const pr = pEl.getBoundingClientRect();
          if (pr.width > 40 && pr.height > 40) {
            heroFace = {
              cx: pr.left + pr.width * 0.51,
              cy: pr.top + pr.height * 0.36,
              rx: Math.min(200, pr.width * 0.24),
              ry: Math.min(180, pr.height * 0.22),
            };
          }
        }
      }

      if (phase === "boot") {
        for (let i = 0; i < SWARM_AGENTS.length; i++) {
          const el = cursorRefs.current[i];
          if (el) el.style.opacity = "0";
        }
        return;
      }

      // Refresh unbuilt visible elements whenever scroll/DOM changes
      refreshQueue(curVh, curVw);
      unbuiltInViewRef.current = pendingQueueRef.current.length + inProgressSetRef.current.size;

      // Dispatch unbuilt visible elements strictly in sequence across free agents (01 → 12 → repeat!)
      while (pendingQueueRef.current.length > 0) {
        const freeSlot = claimFreeSlot();
        if (freeSlot === -1) break;

        // Find next free agent in sequential rotation
        let chosenAgent = -1;
        for (let k = 0; k < SWARM_AGENTS.length; k++) {
          const idx = (seqCursorRef.current + k) % SWARM_AGENTS.length;
          if (!agentsRef.current[idx].job) {
            chosenAgent = idx;
            seqCursorRef.current = (idx + 1) % SWARM_AGENTS.length;
            break;
          }
        }
        if (chosenAgent === -1) {
          boxUsedRef.current[freeSlot] = false;
          break;
        }

        const nextEl = pendingQueueRef.current.shift()!;
        if (builtSetRef.current.has(nextEl) || inProgressSetRef.current.has(nextEl)) {
          boxUsedRef.current[freeSlot] = false;
          continue;
        }

        startBuildJob(chosenAgent, nextEl, freeSlot, curVw, curVh);
      }

      // Update all 12 independent agents!
      for (let i = 0; i < SWARM_AGENTS.length; i++) {
        const a = agentsRef.current[i];
        const meta = SWARM_AGENTS[i];
        const elNode = cursorRefs.current[i];

        if (a.job) {
          const job = a.job;
          job.elapsedMs += dtMs;

          // Keep live element coordinates synced cleanly during scrolling
          const liveRect = job.el.getBoundingClientRect();
          if (liveRect.width >= 12 && liveRect.height >= 10) {
            job.left = Math.max(6, liveRect.left - 3);
            job.top = Math.max(8, liveRect.top - 2);
            job.width = Math.min(curVw - job.left - 8, Math.max(24, liveRect.width + 6));
            job.height = Math.min(curVh - job.top - 16, Math.max(18, liveRect.height + 4));
          }

          if (job.phase === "fly") {
            const rawT = clamp(job.elapsedMs / job.flyMs, 0, 1);
            const t = easeInOutQuad(rawT);
            const u = 1 - t;

            a.x = u * u * job.startX + 2 * u * t * job.ctrlX + t * t * job.left;
            a.y = u * u * job.startY + 2 * u * t * job.ctrlY + t * t * job.top;
            const tanX = 2 * u * (job.ctrlX - job.startX) + 2 * t * (job.left - job.ctrlX);
            const tanY = 2 * u * (job.ctrlY - job.startY) + 2 * t * (job.top - job.ctrlY);
            a.rot += (clamp((Math.atan2(tanY, tanX) * 180) / Math.PI * 0.14, -16, 16) - a.rot) * (1 - Math.exp(-16 * dt));
            a.scale = 1.06;

            hideBoxSlot(job.slot);

            if (rawT >= 1) {
              job.phase = "drag";
              job.elapsedMs = 0;
            }
          } else {
            // TRUE ONE-TIME DRAG: empty element → agent drags blue box left → right → element appears!
            const rawD = clamp(job.elapsedMs / job.dragMs, 0, 1);
            const eased = easeOutCubic(rawD);
            const curW = Math.max(12, job.width * eased);
            const hidePct = Math.max(0, (1 - eased) * 100);

            job.el.style.clipPath = `inset(0 ${hidePct.toFixed(1)}% 0 0)`;
            a.x = clamp(job.left + curW, bounds.minX, bounds.maxX);
            a.y = clamp(job.top + Math.min(job.height, 44), bounds.minY, bounds.maxY);
            a.rot += (0 - a.rot) * (1 - Math.exp(-18 * dt));
            a.scale = 1 + Math.sin(rawD * Math.PI) * 0.08;

            const boxEl = boxRefs.current[job.slot];
            const boxFill = boxFillRefs.current[job.slot];
            const boxTag = boxTagRefs.current[job.slot];
            if (boxEl) {
              boxEl.style.left = `${job.left.toFixed(1)}px`;
              boxEl.style.top = `${job.top.toFixed(1)}px`;
              boxEl.style.width = `${curW.toFixed(1)}px`;
              boxEl.style.height = `${job.height.toFixed(1)}px`;
              boxEl.style.opacity = "1";
              if (boxFill) boxFill.style.transform = `scaleX(${eased.toFixed(3)})`;
              if (boxTag && boxTag.textContent !== job.label) {
                boxTag.textContent = job.label;
              }
            }

            if (rawD >= 1) {
              // PERMANENTLY BUILT — clear clipPath, hide box, NEVER drag this element again!
              job.el.style.clipPath = "";
              hiddenSetRef.current.delete(job.el);
              inProgressSetRef.current.delete(job.el);
              builtSetRef.current.add(job.el);
              hideBoxSlot(job.slot);
              boxUsedRef.current[job.slot] = false;
              a.job = null;
              a.rot = 0;
              a.scale = 1;
            }
          }
        } else {
          // Smooth, natural 2D organic drift across the FULL screen (exact PORTFOLIO.mp4 feel!)
          // — diagonal/curved Lissajous paths (never locked on a horizontal left ↔ right stripe!)
          // — gently orbits the round red ↗ email button on Contact finale!
          const prevX = a.x;
          const prevY = a.y;
          let tx: number;
          let ty: number;
          let stiffness = 7.5;

          if (ctaCenter) {
            // Fast lively Contact finale orbit around the round red ↗ button
            stiffness = 8.2;
            const ang = a.orbitAngle + elapsedSec * (1.28 + (i % 3) * 0.22);
            const rad = a.orbitRadius + Math.sin(elapsedSec * 2.2 + i) * 14;
            tx = ctaCenter.x + Math.cos(ang) * rad;
            ty = ctaCenter.y + Math.sin(ang) * rad;
          } else {
            tx =
              curVw * 0.5 +
              Math.sin(elapsedSec * a.freqX + a.phaseX) * curVw * 0.42 +
              Math.cos(elapsedSec * a.freqX * 0.57 + a.phaseY) * curVw * 0.08;
            ty =
              curVh * 0.48 +
              Math.cos(elapsedSec * a.freqY + a.phaseY) * curVh * 0.36 +
              Math.sin(elapsedSec * a.freqY * 0.63 + a.phaseX) * curVh * 0.08;

            // Keep clear of Naveen's face on Hero desktop
            if (heroFace) {
              const dxF = (tx - heroFace.cx) / heroFace.rx;
              const dyF = (ty - heroFace.cy) / heroFace.ry;
              if (Math.hypot(dxF, dyF) < 1.05) {
                const ang = Math.atan2(dyF || 0.25, dxF || (i % 2 === 0 ? -1 : 1));
                tx = heroFace.cx + Math.cos(ang) * heroFace.rx * 1.2;
                ty = heroFace.cy + Math.sin(ang) * heroFace.ry * 1.2;
              }
            }
          }

          tx = clamp(tx, bounds.minX, bounds.maxX);
          ty = clamp(ty, bounds.minY, bounds.maxY);

          const alpha = 1 - Math.exp(-stiffness * dt);
          a.x += (tx - a.x) * alpha;
          a.y += (ty - a.y) * alpha;

          const vx = (a.x - prevX) / Math.max(dt, 0.008);
          const vy = (a.y - prevY) / Math.max(dt, 0.008);
          const targetRot = clamp((Math.atan2(vy, vx) * 180) / Math.PI * 0.11, -14, 14);
          a.rot += (targetRot - a.rot) * (1 - Math.exp(-14 * dt));
          a.scale += (1.0 - a.scale) * (1 - Math.exp(-12 * dt));
        }

        if (elNode) {
          const isBuilding = Boolean(a.job);
          elNode.style.transform = `translate3d(${a.x.toFixed(1)}px, ${a.y.toFixed(1)}px, 0)`;
          elNode.style.opacity = isBuilding
            ? "1"
            : isMobileRef.current
            ? "0.62"
            : "0.86";
          elNode.style.zIndex = isBuilding ? "62" : "55";
        }
        const arrow = arrowRefs.current[i];
        if (arrow) {
          arrow.style.transform = `rotate(${a.rot.toFixed(1)}deg) scale(${a.scale.toFixed(3)})`;
        }
        const pill = pillRefs.current[i];
        if (pill) {
          pill.style.boxShadow = a.job
            ? `0 0 0 1.5px rgba(255,255,255,0.55), 0 4px 14px ${meta.color}77`
            : "0 2px 8px rgba(0,0,0,0.4)";
        }
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      loopTokenRef.current += 1;
      cancelAnimationFrame(rafId);
      revealAllImmediately();
      unbuiltInViewRef.current = 0;
      if (mo) mo.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [enabled, reducedMotion, setActiveAgentIndex, unbuiltInViewRef]);

  if (!enabled || reducedMotion || introPhase === "boot") return null;

  return (
    <>
      {/* Active one-time drag-to-reveal boxes (only shown while revealing an unbuilt element!) */}
      {Array.from({ length: BOX_POOL }).map((_, slot) => (
        <div
          key={`build-box-${slot}`}
          ref={(el) => {
            boxRefs.current[slot] = el;
          }}
          data-blueprint-slot={slot}
          aria-hidden="true"
          style={{ opacity: 0, willChange: "opacity" }}
          className="figma-selection-box pointer-events-none fixed left-0 top-0 z-[52] rounded-[2px]"
        >
          <span className="pointer-events-none absolute inset-0 overflow-hidden rounded-[2px]">
            <span
              ref={(el) => {
                boxFillRefs.current[slot] = el;
              }}
              style={{ transformOrigin: "left center", transform: "scaleX(0)" }}
              className="block h-full w-full bg-selection/10"
            />
          </span>
          <span className="figma-handle -left-[3px] -top-[3px]" />
          <span className="figma-handle -right-[3px] -top-[3px]" />
          <span className="figma-handle -bottom-[3px] -left-[3px]" />
          <span className="figma-handle -bottom-[3px] -right-[3px]" />
          <span
            ref={(el) => {
              boxTagRefs.current[slot] = el;
            }}
            className="absolute -top-5 left-0 whitespace-nowrap rounded-[3px] bg-selection px-1.5 py-[1px] font-mono text-[8px] font-semibold uppercase tracking-[0.06em] text-white shadow-sm"
          />
        </div>
      ))}

      {/* 12 realistic colored mouse pointers */}
      <div
        ref={containerRef}
        aria-hidden="true"
        data-active-index="0"
        data-active-agent={SWARM_AGENTS[0].name}
        className="pointer-events-none fixed inset-0 z-[55] overflow-hidden"
      >
        {SWARM_AGENTS.map((agent, i) => (
          <div
            key={agent.id}
            ref={(el) => {
              cursorRefs.current[i] = el;
            }}
            data-agent-id={agent.id}
            style={{
              opacity: 0,
              willChange: "transform, opacity",
            }}
            className="pointer-events-none fixed left-0 top-0 select-none"
          >
            <svg
              ref={(el) => {
                arrowRefs.current[i] = el;
              }}
              width="14"
              height="16"
              viewBox="0 0 14 16"
              fill="none"
              style={{ transformOrigin: "1px 1px" }}
              className="drop-shadow-[0_2px_4px_rgba(0,0,0,0.55)]"
            >
              <path
                d="M1 1L12.5 6.4L6.9 8.2L5.1 14L1 1Z"
                fill={agent.color}
                stroke="#0B0A0E"
                strokeWidth="1.25"
                strokeLinejoin="round"
              />
            </svg>

            <div
              ref={(el) => {
                pillRefs.current[i] = el;
              }}
              style={{
                backgroundColor: agent.color,
                color: agent.text,
              }}
              className="ml-2.5 -mt-0.5 inline-flex items-center whitespace-nowrap rounded-[4px] px-1.5 py-[1.5px] font-mono text-[7.5px] font-semibold uppercase tracking-[0.05em] sm:py-[2px] sm:text-[8.5px]"
            >
              <span>{agent.name}</span>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
