import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eff8ff",
          100: "#dbeefe",
          200: "#bfe3fd",
          300: "#93d0fb",
          400: "#5cb7f6",
          500: "#0ea5e9",
          600: "#0284c7",
          700: "#0369a1",
          800: "#075985",
          900: "#0c4a6e",
        },
        gold: {
          400: "#fbbf24",
          500: "#f59e0b",
        },
      },
      boxShadow: {
        card: "0 1px 3px rgba(15,23,42,.06), 0 4px 14px rgba(15,23,42,.05)",
        "card-hover": "0 8px 30px rgba(2,132,199,.14)",
        btn: "0 4px 14px rgba(2,132,199,.35)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
    },
  },
  plugins: [],
};

export default config;
