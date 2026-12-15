import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        florida: {
          red: "#ce1126",
          darkRed: "#a00c1c",
          crimson: "#b00f20",
          gold: "#fccc0d",
          amber: "#c89126",
          bronze: "#ab712a",
          carbon: "#231f20",
          obsidian: "#111111",
          navy: "#10141e",
        },
        politico: {
          red: "#d32f2f",
          darkRed: "#b71c1c",
          black: "#111111",
          darkGray: "#333333",
          midGray: "#666666",
          lightGray: "#f4f4f4",
          border: "#e2e2e2",
        },
      },
      fontFamily: {
        serif: ["Georgia", "Cambria", "Times New Roman", "Times", "serif"],
        sans: ["Arial", "Helvetica", "sans-serif"],
        author: ["'Encercle Sans Cir'", "-apple-system", "BlinkMacSystemFont", "'Segoe UI'", "Roboto", "sans-serif"],
        georgia: ["Georgia", "Cambria", "'Times New Roman'", "Times", "serif"],
        ecoleta: ["'Ecoleta Emi Old'", "'Ecoleta'", "Georgia", "serif"],
        din: ["'DIN 2014'", "'DIN'", "-apple-system", "BlinkMacSystemFont", "'Segoe UI'", "Roboto", "sans-serif"],
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
};
export default config;
