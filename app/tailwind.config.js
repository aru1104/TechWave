/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#16213E",
          50: "#EEF0F6",
          100: "#DADFEC",
          300: "#7C88AC",
          500: "#3A4874",
          700: "#222E52",
          900: "#0E1730",
        },
        paper: {
          DEFAULT: "#F3F4F1",
          dim: "#E9EAE4",
        },
        amber: {
          DEFAULT: "#F2A93B",
          dark: "#D68C1E",
          light: "#FCE3B4",
        },
        teal: {
          DEFAULT: "#0F7173",
          dark: "#0A5254",
          light: "#CFE8E8",
        },
        line: "#D9DAD3",
        rose: {
          DEFAULT: "#C64B3C",
          light: "#F6DAD5",
        },
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'IBM Plex Mono'", "monospace"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(22, 33, 62, 0.06), 0 4px 16px rgba(22, 33, 62, 0.06)",
      },
      borderRadius: {
        card: "10px",
      },
    },
  },
  plugins: [],
};
