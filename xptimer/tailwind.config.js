/** @type {import("tailwindcss").Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx,jsx,js}"],
  theme: {
    extend: {
      fontFamily: {
        display: ['"DM Mono"', 'ui-monospace', 'SFMono-Regular'],
        sans: ['"Manrope"', 'ui-sans-serif', 'system-ui'],
      },
      colors: {
        ink: "#0B1221",
        neon: "#2BD4BF",
        ember: "#F59E0B",
      },
      boxShadow: {
        glow: "0 0 40px rgba(43,212,191,0.25)",
      },
    },
  },
  plugins: [],
};
