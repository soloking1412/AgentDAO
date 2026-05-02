import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace"],
      },
      colors: {
        surface: "#0c0f14",
        card: "#141a22",
        line: "#253041",
        accent: "#5eead4",
        muted: "#94a3b8",
      },
    },
  },
  plugins: [],
} satisfies Config;
