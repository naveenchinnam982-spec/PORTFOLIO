import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./data/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "#0B0A0E",
        surface: "#121116",
        accent: "#E8452C",
        cream: "#F2EFE9",
        muted: "#8C8992",
        selection: "#4C9BE8",
      },
      fontFamily: {
        display: ["var(--font-anton)", "Impact", "sans-serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "ui-monospace", "monospace"],
        hand: ["var(--font-patrick-hand)", "cursive"],
      },
    },
  },
  plugins: [],
};

export default config;
