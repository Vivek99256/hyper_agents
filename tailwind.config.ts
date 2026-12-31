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
      boxShadow: { soft: "0 1px 2px rgb(0 0 0 / .04), 0 4px 16px -8px rgb(0 0 0 / .08)", pop: "0 8px 32px -12px rgb(0 0 0 / .22)" },
    },
  },
} satisfies Config;
