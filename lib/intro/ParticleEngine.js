// ParticleEngine.js — High-volume 60 FPS Canvas 2D particle system with physics, glow, trails & morphing.

export class ParticleEngine {
  constructor(count = 2200) {
    this.count = count;
    this.particles = [];
    this.ambient = [];
    this.width = 450;
    this.height = 800;
    this.init(count);
  }

  init(count) {
    this.count = count;
    this.particles = new Array(count);
    for (let i = 0; i < count; i++) {
      this.particles[i] = {
        x: (Math.random() - 0.5) * 420,
        y: (Math.random() - 0.5) * 760,
        z: (Math.random() - 0.5) * 260,
        vx: 0,
        vy: 0,
        ax: 0,
        ay: 0,
        tx: 0,
        ty: 0,
        tz: 0,
        // Current & target colors (RGB)
        r: 255,
        g: 181,
        b: 223,
        tr: 255,
        tg: 79,
        tb: 163,
        size: 1.0 + Math.random() * 1.9,
        baseSize: 1.0 + Math.random() * 1.9,
        opacity: 0,
        targetOpacity: 0.9,
        phase: Math.random() * Math.PI * 2,
        speed: 0.7 + Math.random() * 1.4,
        glow: Math.random() > 0.72,
        isSpark: false,
      };
    }

    const ambCount = Math.max(60, Math.round(count * 0.08));
    this.ambient = [];
    for (let i = 0; i < ambCount; i++) {
      this.ambient.push({
        x: Math.random(),
        y: Math.random(),
        vx: (Math.random() - 0.5) * 0.015,
        vy: -0.008 - Math.random() * 0.02,
        size: 0.8 + Math.random() * 1.9,
        alpha: 0.15 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
        color:
          i % 3 === 0 ? "#ffb5df" : i % 3 === 1 ? "#ffd77a" : "#a56bff",
      });
    }
  }

  resize(width, height) {
    this.width = width;
    this.height = height;
  }

  /**
   * Assign morph targets ({ x, y, z, r, g, b, size, opacity, isSpark })
   * safely across the full particle pool.
   */
  setTargets(targets) {
    if (!targets || targets.length === 0) return;
    const len = targets.length;
    for (let i = 0; i < this.count; i++) {
      const t = targets[i % len];
      const p = this.particles[i];
      p.tx = t.x;
      p.ty = t.y;
      p.tz = t.z || 0;
      p.tr = t.r;
      p.tg = t.g;
      p.tb = t.b;
      p.baseSize = t.size !== undefined ? t.size : p.baseSize;
      p.targetOpacity = t.opacity !== undefined ? t.opacity : 0.9;
      p.isSpark = Boolean(t.isSpark);
    }
  }

  /** Scatter particles gracefully outward with gentle swirl impulse */
  scatter(force = 240, verticalBoost = 0) {
    for (let i = 0; i < this.count; i++) {
      const p = this.particles[i];
      const angle = Math.atan2(p.y, p.x) + (Math.random() - 0.5) * 1.6;
      const mag = (0.35 + Math.random() * 0.85) * force;
      p.vx += Math.cos(angle) * mag;
      p.vy += Math.sin(angle) * mag - verticalBoost * (0.4 + Math.random() * 0.8);
    }
  }

  update(dt, elapsed, mode = "morph", strength = 4.2) {
    const damping = Math.exp(-3.4 * dt);

    for (let i = 0; i < this.count; i++) {
      const p = this.particles[i];

      if (mode === "swirl") {
        // Organic vortex swirling inward toward center
        const ang = Math.atan2(p.y, p.x) + 1.45 * dt;
        const dist = Math.hypot(p.x, p.y);
        const pull = Math.max(0.2, dist * 0.96);
        const gx = Math.cos(ang) * pull * 0.45 + p.tx * 0.55;
        const gy = Math.sin(ang) * pull * 0.45 + p.ty * 0.55;
        p.ax = (gx - p.x) * strength;
        p.ay = (gy - p.y) * strength;
      } else {
        // Smooth spring attraction toward target geometry + living breathing float
        const breathX = Math.sin(elapsed * 1.8 * p.speed + p.phase) * (p.isSpark ? 7 : 1.6);
        const breathY = Math.cos(elapsed * 1.5 * p.speed + p.phase) * (p.isSpark ? 7 : 1.6);
        p.ax = (p.tx + breathX - p.x) * strength;
        p.ay = (p.ty + breathY - p.y) * strength;
      }

      p.vx = (p.vx + p.ax * dt) * damping;
      p.vy = (p.vy + p.ay * dt) * damping;
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      // Smooth RGB color morphing
      const cLerp = Math.min(1, dt * 3.8);
      p.r += (p.tr - p.r) * cLerp;
      p.g += (p.tg - p.g) * cLerp;
      p.b += (p.tb - p.b) * cLerp;

      p.opacity += (p.targetOpacity - p.opacity) * Math.min(1, dt * 4.5);
      p.size = p.baseSize;
    }

    // Update ambient floating stardust
    for (let i = 0; i < this.ambient.length; i++) {
      const a = this.ambient[i];
      a.x += a.vx * dt;
      a.y += a.vy * dt;
      if (a.y < -0.02) {
        a.y = 1.02;
        a.x = Math.random();
      }
      if (a.x < -0.02) a.x = 1.02;
      if (a.x > 1.02) a.x = -0.02;
    }
  }

  renderAmbient(ctx, width, height, elapsed, intensity = 1) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < this.ambient.length; i++) {
      const a = this.ambient[i];
      const twinkle = 0.65 + 0.35 * Math.sin(elapsed * 3.2 + a.phase);
      ctx.globalAlpha = a.alpha * twinkle * intensity;
      ctx.fillStyle = a.color;
      ctx.beginPath();
      ctx.arc(a.x * width, a.y * height, a.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  render(ctx, cx, cy, scale = 1, elapsed = 0, masterAlpha = 1, trailStrength = 0) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    for (let i = 0; i < this.count; i++) {
      const p = this.particles[i];
      const twinkle = p.isSpark
        ? 0.45 + 0.55 * Math.sin(elapsed * 6.5 * p.speed + p.phase)
        : 0.78 + 0.22 * Math.sin(elapsed * 2.8 * p.speed + p.phase);

      const alpha = Math.max(0, Math.min(1, p.opacity * twinkle * masterAlpha));
      if (alpha < 0.02) continue;

      const px = cx + p.x * scale;
      const py = cy + p.y * scale;
      const depthScale = 1 + (p.tz || 0) * 0.0018;
      const rad = Math.max(0.6, p.size * scale * depthScale);

      const rr = Math.round(p.r);
      const gg = Math.round(p.g);
      const bb = Math.round(p.b);

      // Soft vertical/velocity light streak during particle morph transitions
      if (trailStrength > 0.05) {
        const speed = Math.hypot(p.vx, p.vy);
        if (speed > 18) {
          ctx.strokeStyle = `rgba(${rr},${gg},${bb},${(alpha * 0.38 * trailStrength).toFixed(3)})`;
          ctx.lineWidth = rad * 0.9;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(
            px - p.vx * 0.055 * trailStrength * scale,
            py - p.vy * 0.055 * trailStrength * scale
          );
          ctx.stroke();
        }
      }

      // Soft bloom halo on highlighted particles
      if (p.glow || p.isSpark) {
        ctx.fillStyle = `rgba(${rr},${gg},${bb},${(alpha * 0.22).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, rad * 2.8, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = `rgba(${rr},${gg},${bb},${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}
