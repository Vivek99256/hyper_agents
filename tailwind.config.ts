import type { Config } from "tailwindcss";
const v = (n: string) => `rgb(var(--${n}) / <alpha-value>)`;
export default {
  darkMode: "class",
  content: ["./app/**/*.tsx", "./components/**/*.tsx", "./lib/**/*.ts"],
  theme: {
    extend: {
      colors: { canvas: v("canvas"), surface: v("surface"), sunken: v("sunken"), ink: v("ink"), muted: v("muted"), line: v("line"), accent: v("accent"), "accent-soft": v("accent-soft"), "on-accent": v("on-accent"), attention: v("attention"), danger: v("danger") },
      fontFamily: { sans: ["'Geist Variable'", "Geist", "system-ui", "sans-serif"], serif: ["Newsreader", "Georgia", "serif"] },
      borderRadius: { sm: "6px", DEFAULT: "8px", md: "8px", lg: "12px", xl: "16px" },
      boxShadow: { soft: "0 1px 2px rgb(0 0 0 / .04), 0 6px 20px -12px rgb(0 0 0 / .12)", pop: "0 2px 6px rgb(0 0 0 / .06), 0 24px 48px -20px rgb(0 0 0 / .28)", glow: "0 1px 2px rgb(0 0 0 / .12), 0 10px 22px -10px rgb(var(--accent) / .7)" },
    },
  },
} satisfies Config;
