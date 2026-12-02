import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: "#172554",
        royal: "#2563EB",
        sky: { 50: "#E0F2FE" },
        surface: "#F8FAFC",
        ink: "#1E293B",
        muted: "#64748B",
        success: "#16A34A",
        warning: "#F59E0B",
        danger: "#EF4444",
      },
      fontFamily: { sans: ["var(--font-jakarta)", "system-ui", "sans-serif"] },
      boxShadow: { card: "0 1px 2px rgba(23,37,84,.06), 0 4px 12px rgba(23,37,84,.04)" },
      borderRadius: { xl2: "1rem" },
    },
  },
  plugins: [],
};
export default config;
