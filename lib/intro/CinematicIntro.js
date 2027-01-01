// CinematicIntro.js — 20-second, 6-scene programmatic particle-bouquet intro director.

import { ParticleEngine } from "./ParticleEngine";
import { CodeAnimation } from "./CodeAnimation";
import { generateBouquetTargets } from "./FlowerGenerator";

const TOTAL_DURATION = 20.0; // seconds

export class CinematicIntro {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.onProgress = callbacks.onProgress || (() => {});
    this.onSceneChange = callbacks.onSceneChange || (() => {});
    this.onComplete = callbacks.onComplete || (() => {});

    this.codeAnim = new CodeAnimation();
    this.isMobile = typeof window !== "undefined" && window.innerWidth < 768;
    const lowCore =
      typeof navigator !== "undefined" &&
      navigator.hardwareConcurrency &&
      navigator.hardwareConcurrency <= 4;
    const pCount = this.isMobile || lowCore ? 1150 : 2350;
    this.engine = new ParticleEngine(pCount);

    this.pinkTargets = generateBouquetTargets(pCount, "pinkWhite");
    this.goldTargets = generateBouquetTargets(pCount, "goldPink");
    this.codeTargets = [];

    this.width = 450;
    this.height = 800;
    this.dpr = 1;
    this.elapsed = 0;
    this.running = false;
    this.paused = false;
    this.completed = false;
    this.rafId = 0;
    this.lastTs = 0;
    this.activeScene = -1;
    this.swappedToBouquet = false;
    this.swappedToMorph = false;
    this.swappedToGold = false;

    this.handleResize = this.resize.bind(this);
    this.handleVisibility = this.onVisibilityChange.bind(this);
    this.loop = this.tick.bind(this);
  }

  resize() {
    if (!this.canvas || !this.ctx) return;
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(300, rect.width || window.innerWidth);
    this.height = Math.max(400, rect.height || window.innerHeight);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.engine.resize(this.width, this.height);
    // Re-sample code pixels for crisp break-apart on Scene 3
    this.codeTargets = this.codeAnim.sampleCodeParticles(
      Math.min(this.width, 520),
      Math.min(this.height, 920),
      this.engine.count
    );
  }

  onVisibilityChange() {
    if (!document.hidden) {
      this.lastTs = performance.now();
    }
  }

  start() {
    if (!this.ctx) {
      this.onComplete();
      return;
    }
    this.resize();
    window.addEventListener("resize", this.handleResize);
    document.addEventListener("visibilitychange", this.handleVisibility);

    this.elapsed = 0;
    this.activeScene = -1;
    this.completed = false;
    this.paused = false;
    this.swappedToBouquet = false;
    this.swappedToMorph = false;
    this.swappedToGold = false;

    if (this.codeTargets.length > 0) {
      this.engine.setTargets(this.codeTargets);
    }

    this.running = true;
    this.lastTs = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  pause() {
    this.paused = true;
  }

  resume() {
    this.paused = false;
    this.lastTs = performance.now();
  }

  skip() {
    if (this.completed) return;
    this.completed = true;
    this.stop();
    this.onComplete();
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.rafId);
    window.removeEventListener("resize", this.handleResize);
    document.removeEventListener("visibilitychange", this.handleVisibility);
  }

  destroy() {
    this.stop();
  }

  tick(now) {
    if (!this.running) return;
    this.rafId = requestAnimationFrame(this.loop);

    if (this.paused || document.hidden) {
      this.lastTs = now;
      return;
    }

    const dt = Math.min((now - this.lastTs) / 1000, 0.05);
    this.lastTs = now;
    this.elapsed += dt;

    const t = Math.min(TOTAL_DURATION, this.elapsed);
    this.onProgress(t / TOTAL_DURATION, t);

    // Scene detection (1..6)
    const scene =
      t < 2
        ? 1
        : t < 5
        ? 2
        : t < 8
        ? 3
        : t < 12
        ? 4
        : t < 16
        ? 5
        : 6;
    if (scene !== this.activeScene) {
      this.activeScene = scene;
      this.onSceneChange(scene);
    }

    this.renderFrame(t, dt);

    if (this.elapsed >= TOTAL_DURATION && !this.completed) {
      this.completed = true;
      this.stop();
      this.onComplete();
    }
  }

  renderFrame(t, dt) {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const cx = w * 0.5;
    const cy = h * 0.51;

    // 9:16 bouquet scale adapts cleanly to both mobile & centered desktop frame
    const baseScale = Math.min(w / 340, h / 620) * 1.05;
    const camZoom =
      t < 2
        ? 1.0 + (t / 2) * 0.04
        : t >= 16
        ? 1.02 + ((t - 16) / 4) * 0.09
        : 1.02;

    // 1. Deep obsidian black (#050308) with subtle atmospheric burgundy/pink glow
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = t >= 5 && t < 16 ? "rgba(5, 3, 8, 0.34)" : "#050308";
    ctx.fillRect(0, 0, w, h);

    const glowStrength =
      t < 2
        ? 0.25 + (t / 2) * 0.2
        : t >= 12
        ? 0.58 + Math.sin(t * 2) * 0.08
        : 0.45;
    const grad = ctx.createRadialGradient(
      cx,
      cy - 30 * baseScale,
      12,
      cx,
      cy - 20 * baseScale,
      Math.max(w, h) * 0.58
    );
    if (t >= 12) {
      grad.addColorStop(0, `rgba(255, 215, 122, ${(0.18 * glowStrength).toFixed(3)})`);
      grad.addColorStop(0.35, `rgba(255, 79, 163, ${(0.22 * glowStrength).toFixed(3)})`);
      grad.addColorStop(0.7, `rgba(33, 8, 25, ${(0.45 * glowStrength).toFixed(3)})`);
    } else {
      grad.addColorStop(0, `rgba(255, 79, 163, ${(0.2 * glowStrength).toFixed(3)})`);
      grad.addColorStop(0.42, `rgba(165, 107, 255, ${(0.1 * glowStrength).toFixed(3)})`);
      grad.addColorStop(0.72, `rgba(33, 8, 25, ${(0.55 * glowStrength).toFixed(3)})`);
    }
    grad.addColorStop(1, "rgba(5, 3, 8, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Floating background micro-particles across all scenes
    this.engine.renderAmbient(ctx, w, h, t, t < 2 ? 0.85 : 1.0);

    // --- SCENE 1 (0–2 s): Dark atmospheric opening + faint programming glyphs ---
    if (t < 2.6) {
      const a = t < 1.8 ? Math.min(1, t / 0.8) : Math.max(0, 1 - (t - 1.8) / 0.8);
      this.codeAnim.renderOpeningGlyphs(ctx, w, h, t, a);
    }

    // --- SCENE 2 (2–5 s): Line-by-line Python code animation ---
    if (t >= 1.8 && t < 5.65) {
      const p = Math.min(1, Math.max(0, (t - 1.85) / 2.9));
      const fadeOut = t > 4.9 ? Math.min(1, (t - 4.9) / 0.72) : 0;
      this.codeAnim.renderCode(ctx, w, h, p, t, fadeOut);
    }

    // --- SCENE 3 (5–8 s): Code breaks into thousands of swirling glowing particles ---
    if (t >= 4.95 && !this.swappedToBouquet) {
      this.swappedToBouquet = true;
      if (this.codeTargets.length > 0) {
        // Place particles directly on code positions then blast outward softly!
        this.engine.setTargets(this.codeTargets);
        for (let i = 0; i < this.engine.count; i++) {
          const p = this.engine.particles[i];
          const src = this.codeTargets[i % this.codeTargets.length];
          p.x = src.x;
          p.y = src.y;
          p.r = src.r;
          p.g = src.g;
          p.b = src.b;
          p.opacity = 0.95;
        }
      }
      this.engine.scatter(210, 45);
      this.engine.setTargets(this.pinkTargets);
    }

    // --- SCENE 5 (12–16 s): Separate briefly + vertical light trails + morph to Gold & Pink ---
    if (t >= 12.0 && !this.swappedToMorph) {
      this.swappedToMorph = true;
      this.engine.scatter(165, 110);
      this.engine.setTargets(this.goldTargets);
    }
    if (t >= 13.6 && !this.swappedToGold) {
      this.swappedToGold = true;
      this.engine.setTargets(this.goldTargets);
    }

    // Update & render main particle bouquet across Scenes 3–6
    if (t >= 4.95) {
      const mode = t >= 5 && t < 7.4 ? "swirl" : "morph";
      const strength = t < 8 ? 3.2 : t >= 12 && t < 13.4 ? 2.1 : 4.8;
      const trail = t >= 5 && t < 8.6 ? 1.0 : t >= 12 && t < 15.2 ? 0.95 : 0.15;
      this.engine.update(dt, t, mode, strength);
      const fadeEnd = t > 18.8 ? Math.max(0, 1 - (t - 18.8) / 1.2) : 1;
      this.engine.render(ctx, cx, cy, baseScale * camZoom, t, fadeEnd, trail);
    }

    // Subtle vertical light streaks during Scene 5 morphing
    if (t >= 12 && t < 15.6) {
      const stAlpha = Math.sin(((t - 12) / 3.6) * Math.PI) * 0.28;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 8; i++) {
        const lx = cx + (i - 3.5) * (36 * baseScale);
        const ly = cy - 220 * baseScale + ((t * 140 + i * 90) % (420 * baseScale));
        const lg = ctx.createLinearGradient(lx, ly - 55, lx, ly + 55);
        lg.addColorStop(0, "rgba(255,215,122,0)");
        lg.addColorStop(0.5, `rgba(255,215,122,${stAlpha.toFixed(3)})`);
        lg.addColorStop(1, "rgba(255,79,163,0)");
        ctx.strokeStyle = lg;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(lx, ly - 55);
        ctx.lineTo(lx, ly + 55);
        ctx.stroke();
      }
      ctx.restore();
    }

    // --- SCENE 6 (16–20 s): Elegant final bouquet reveal + rotating sparkles + typography ---
    if (t >= 15.8) {
      const revAlpha =
        t < 17.0
          ? (t - 15.8) / 1.2
          : t > 18.9
          ? Math.max(0, 1 - (t - 18.9) / 1.1)
          : 1;
      ctx.save();
      ctx.globalAlpha = revAlpha;
      ctx.textAlign = "center";

      // Rotating faint sparkle ring around title
      const titleY = cy + 162 * baseScale;
      ctx.shadowColor = "rgba(255, 79, 163, 0.55)";
      ctx.shadowBlur = 18;
      ctx.fillStyle = "#ffffff";
      ctx.font = `700 ${Math.round(Math.max(18, Math.min(28, w * 0.064)))}px "Anton", Impact, sans-serif`;
      ctx.fillText("NAVEEN CHINNAM", cx, titleY);

      ctx.shadowColor = "rgba(255, 215, 122, 0.4)";
      ctx.shadowBlur = 10;
      ctx.fillStyle = "#ffd77a";
      ctx.font = `500 ${Math.round(Math.max(9.5, Math.min(11.5, w * 0.025)))}px "JetBrains Mono", Consolas, monospace`;
      ctx.fillText("AI & DATA SCIENCE STUDENT", cx, titleY + 24);
      ctx.restore();
    }
  }
}
