/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Playfair Display'", "serif"],
        body: ["'Outfit'", "sans-serif"],
        mono: ["'DM Mono'", "monospace"],
      },
      colors: {
        gold: {
          DEFAULT: "#c8a96e",
          light: "#e0c99a",
          dark: "#a07840",
        },
        surface: {
          DEFAULT: "#161610",
          raised: "#1e1e15",
          subtle: "#0d0d0a",
        },
        border: "#2a2215",
      },
      animation: {
        "fade-up": "fadeUp 0.4s ease both",
        "slide-in": "slideIn 0.3s ease",
        "pulse-slow": "pulse 2s infinite",
      },
      keyframes: {
        fadeUp: { from: { opacity: 0, transform: "translateY(16px)" }, to: { opacity: 1, transform: "translateY(0)" } },
        slideIn: { from: { transform: "translateX(100%)" }, to: { transform: "translateX(0)" } },
      },
    },
  },
  plugins: [],
};
