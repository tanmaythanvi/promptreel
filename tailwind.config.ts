import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        reel: {
          field: "#1b1e23",
          line: "#363b44",
          text: "#eceef1",
          muted: "#9aa1ac",
          accent: "#7fd1ae"
        }
      }
    }
  },
  plugins: []
};

export default config;
