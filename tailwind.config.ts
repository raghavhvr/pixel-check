import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#08111f",
        panel: "#0e1a2f",
        panel2: "#13233d",
        line: "#223653",
        accent: "#7dd3fc",
        good: "#34d399",
        warn: "#fbbf24",
        bad: "#fb7185"
      }
    }
  },
  plugins: []
};
export default config;
