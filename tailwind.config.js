/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["Syne", "Space Grotesk", "Inter", "sans-serif"],
        sans: ["Inter", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"]
      },
      colors: {
        obsidian: "#060608",
        surface: "#0d0d11",
        elevated: "#14141a",
        bone: "#F4F4F5",
        zincmuted: "#A1A1AA",
        emeraldglow: "#10B981"
      }
    }
  },
  plugins: []
};
