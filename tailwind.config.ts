import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        dairy: {
          ink: "#13231f",
          muted: "#66756f",
          line: "#dfe8e2",
          wash: "#f6faf7",
          green: "#1f8a5b",
          mint: "#dff4e9",
          blue: "#31556b",
          yellow: "#f7c948",
          amber: "#f59e0b",
          red: "#dc3f3f",
        },
      },
      boxShadow: {
        soft: "0 18px 45px rgba(23, 50, 42, 0.08)",
      },
    },
  },
  plugins: [],
};

export default config;
