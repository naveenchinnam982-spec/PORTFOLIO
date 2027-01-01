// CodeAnimation.js — Original Python particle/flower geometry code with typing, syntax glow & pixel sampling.

const PYTHON_LINES = [
  [
    { t: "import ", c: "#ff4fa3" },
    { t: "math, random", c: "#ffb5df" },
  ],
  [
    { t: "from ", c: "#ff4fa3" },
    { t: "cosmos ", c: "#a56bff" },
    { t: "import ", c: "#ff4fa3" },
    { t: "LightField", c: "#ffffff" },
  ],
  [],
  [
    { t: "PALETTE ", c: "#a56bff" },
    { t: "= [", c: "#ffb5df" },
    { t: "'#ff4fa3'", c: "#ffd77a" },
    { t: ", ", c: "#ffffff" },
    { t: "'#ffb5df'", c: "#ff4fa3" },
    { t: ", ", c: "#ffffff" },
    { t: "'#ffd77a'", c: "#ffd77a" },
    { t: "]", c: "#ffb5df" },
  ],
  [],
  [
    { t: "def ", c: "#ff4fa3" },
    { t: "petal_curve", c: "#60a5fa" },
    { t: "(theta, k=", c: "#ffffff" },
    { t: "5", c: "#ffd77a" },
    { t: "):", c: "#ffffff" },
  ],
  [
    { t: "    r = ", c: "#ffffff" },
    { t: "0.78 ", c: "#ffd77a" },
    { t: "+ ", c: "#ff4fa3" },
    { t: "0.32 ", c: "#ffd77a" },
    { t: "* math.cos(k * theta)", c: "#ffb5df" },
  ],
  [
    { t: "    return ", c: "#ff4fa3" },
    { t: "(r * math.cos(theta), r * math.sin(theta))", c: "#ffffff" },
  ],
  [],
  [
    { t: "def ", c: "#ff4fa3" },
    { t: "grow_bouquet", c: "#60a5fa" },
    { t: "(blooms=", c: "#ffffff" },
    { t: "10", c: "#ffd77a" },
    { t: ", stars=", c: "#ffffff" },
    { t: "2400", c: "#ffd77a" },
    { t: "):", c: "#ffffff" },
  ],
  [
    { t: "    field = LightField(palette=PALETTE)", c: "#a56bff" },
  ],
  [
    { t: "    for ", c: "#ff4fa3" },
    { t: "i ", c: "#ffffff" },
    { t: "in ", c: "#ff4fa3" },
    { t: "range(", c: "#60a5fa" },
    { t: "blooms", c: "#ffffff" },
    { t: "):", c: "#ffffff" },
  ],
  [
    { t: "        field.emit_rose(petal_curve, idx=i)", c: "#ffb5df" },
  ],
  [
    { t: "    field.tie_ribbon(", c: "#60a5fa" },
    { t: "glow=", c: "#ffffff" },
    { t: "True", c: "#a56bff" },
    { t: ", gold=", c: "#ffffff" },
    { t: "1.4", c: "#ffd77a" },
    { t: ")", c: "#60a5fa" },
  ],
  [
    { t: "    return ", c: "#ff4fa3" },
    { t: "field.bloom()", c: "#ffd77a" },
  ],
];

const AMBIENT_GLYPHS = ["{", "}", "∑", "π", "λ", "sin()", "cos()", "0xFF", "[]", "=>"];

export class CodeAnimation {
  constructor() {
    this.lines = PYTHON_LINES;
    this.charLines = PYTHON_LINES.map((tokens) => {
      const out = [];
      for (const tok of tokens) {
        for (const ch of tok.t) {
          out.push({ ch, c: tok.c });
        }
      }
      return out;
    });
    this.glyphSeeds = Array.from({ length: 14 }, (_, i) => ({
      text: AMBIENT_GLYPHS[i % AMBIENT_GLYPHS.length],
      x: 0.1 + ((i * 37) % 80) / 100,
      y: 0.12 + ((i * 23) % 76) / 100,
      speed: 0.015 + (i % 4) * 0.008,
      phase: i * 1.1,
    }));
  }

  /** Render floating faint programming symbols during Scene 1 (0–2 s) */
  renderOpeningGlyphs(ctx, width, height, elapsed, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.font = `500 ${Math.max(11, Math.round(width * 0.028))}px "JetBrains Mono", Consolas, monospace`;
    for (const g of this.glyphSeeds) {
      const y = ((g.y - elapsed * g.speed) % 1 + 1) % 1;
      const pulse = 0.4 + 0.6 * Math.sin(elapsed * 2.2 + g.phase);
      ctx.globalAlpha = alpha * 0.24 * pulse;
      ctx.fillStyle = g.phase % 2 > 1 ? "#ff4fa3" : "#a56bff";
      ctx.fillText(g.text, g.x * width, y * height);
    }
    ctx.restore();
  }

  /** Render syntax-highlighted Python lines with glowing typing effect (Scene 2: 2–5 s) */
  renderCode(ctx, width, height, progress, elapsed, fadeOut = 0) {
    const alpha = Math.max(0, 1 - fadeOut);
    if (alpha <= 0.01) return;

    const fontSize = Math.max(9.5, Math.min(13.5, width * 0.027));
    const lineH = fontSize * 1.72;
    const totalH = this.charLines.length * lineH;
    const startX = Math.max(16, width * 0.075);
    // Gentle vertical drift upward as code transforms into light
    const driftY = (height - totalH) * 0.48 - progress * 18 - fadeOut * 28;

    ctx.save();
    ctx.font = `500 ${fontSize.toFixed(1)}px "JetBrains Mono", Consolas, monospace`;
    ctx.textBaseline = "top";

    const nonEmptyCount = this.charLines.filter((l) => l.length > 0).length;
    let activeIdx = 0;

    for (let i = 0; i < this.charLines.length; i++) {
      const chars = this.charLines[i];
      if (chars.length === 0) continue;

      const t0 = activeIdx / nonEmptyCount * 0.86;
      const t1 = Math.min(1, t0 + 0.14);
      activeIdx++;

      if (progress < t0) continue;
      const lineP = Math.min(1, (progress - t0) / Math.max(0.04, t1 - t0));
      const shown = Math.max(1, Math.round(lineP * chars.length));

      let x = startX;
      const y = driftY + i * lineH;

      // Soft atmospheric line highlight behind newest active line
      if (lineP < 1) {
        ctx.fillStyle = `rgba(255, 79, 163, ${(0.08 * alpha).toFixed(3)})`;
        ctx.fillRect(startX - 8, y - 2, width - startX * 2 + 16, lineH);
      }

      // Draw line number softly
      ctx.globalAlpha = alpha * 0.3;
      ctx.fillStyle = "#a56bff";
      ctx.fillText(String(i + 1).padStart(2, "0"), startX - fontSize * 1.9, y);

      // Draw glowing syntax-colored characters
      for (let k = 0; k < shown; k++) {
        const item = chars[k];
        ctx.globalAlpha = alpha;
        ctx.shadowColor = item.c;
        ctx.shadowBlur = fadeOut > 0.05 ? 14 : 7;
        ctx.fillStyle = item.c;
        ctx.fillText(item.ch, x, y);
        x += ctx.measureText(item.ch).width;
      }

      // Glowing typing caret
      if (lineP < 1 || (i === this.charLines.length - 1 && fadeOut < 0.2)) {
        if (Math.sin(elapsed * 12) > -0.2 || lineP < 1) {
          ctx.globalAlpha = alpha;
          ctx.shadowColor = "#ff4fa3";
          ctx.shadowBlur = 10;
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(x + 2, y + 1, 2, fontSize * 1.08);
        }
      }
    }

    ctx.restore();
  }

  /**
   * Sample actual rendered Python code coordinates into particle positions
   * so Scene 3 genuinely breaks the code APART into thousands of glowing particles!
   */
  sampleCodeParticles(width, height, targetCount = 2200) {
    const off = document.createElement("canvas");
    off.width = Math.max(200, Math.round(width));
    off.height = Math.max(300, Math.round(height));
    const octx = off.getContext("2d");
    if (!octx) return [];

    this.renderCode(octx, off.width, off.height, 1.0, 0, 0);
    const data = octx.getImageData(0, 0, off.width, off.height).data;
    const pts = [];
    const step = 3;
    const cx = off.width * 0.5;
    const cy = off.height * 0.5;

    for (let y = 0; y < off.height; y += step) {
      for (let x = 0; x < off.width; x += step) {
        const idx = (y * off.width + x) * 4;
        const a = data[idx + 3];
        if (a > 70) {
          pts.push({
            x: x - cx,
            y: y - cy,
            z: (Math.random() - 0.5) * 90,
            r: data[idx],
            g: data[idx + 1],
            b: data[idx + 2],
            size: 1.0 + Math.random() * 1.5,
            opacity: 0.92,
            isSpark: false,
          });
        }
      }
    }

    if (pts.length === 0) return [];
    // Randomly shuffle & sample up to targetCount
    const out = [];
    for (let i = 0; i < targetCount; i++) {
      out.push(pts[(i * 7919) % pts.length]);
    }
    return out;
  }
}
