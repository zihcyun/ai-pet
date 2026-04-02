import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}", "../../packages/shared/src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        shell: "#06131a",
        mist: "#d5f6ff",
        pulse: "#7ee7ff",
        ember: "#ffb486",
        rose: "#ff93c4"
      },
      boxShadow: {
        aura: "0 0 80px rgba(126, 231, 255, 0.25)"
      },
      animation: {
        "float-slow": "float 6s ease-in-out infinite",
        shimmer: "shimmer 3.2s linear infinite"
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" }
        },
        shimmer: {
          "0%": { backgroundPosition: "0% 50%" },
          "100%": { backgroundPosition: "200% 50%" }
        }
      }
    }
  },
  plugins: []
};

export default config;
