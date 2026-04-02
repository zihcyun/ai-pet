import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}", "../../packages/shared/src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#120f14",
        dusk: "#4f4045",
        sand: "#f6e7d8",
        coral: "#ff8d73",
        mint: "#8ee8d5"
      },
      boxShadow: {
        panel: "0 32px 80px rgba(18, 15, 20, 0.18)"
      }
    }
  },
  plugins: []
};

export default config;
