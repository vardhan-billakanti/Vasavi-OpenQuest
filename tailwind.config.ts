import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        // Kexsio / Echoform reference color palette
        paper: "#f8f8f6",
        ink: "#1b1b1b",
        muted: "#6e6e6b",
        charcoal: "#242424",
        borderline: "#d7d7d3",
        mint: "#cedcc0",
        lavender: "#aaa5e8",
        vermilion: "#ff6922",
        cobalt: "#24469b",
        emerald: {
          50: "#f2f7f0",
          100: "#e1ede0",
          200: "#cedcc0",
          300: "#acc499",
          400: "#86a670",
          500: "#5b8443",
          600: "#446731",
          700: "#324e24",
          800: "#223518",
          900: "#13200d",
        },
      },
      fontFamily: {
        sans: ["var(--font-dm-sans)", '"DM Sans"', "system-ui", "-apple-system", "sans-serif"],
      },
      boxShadow: {
        editorial: "0 16px 34px rgba(27, 27, 27, 0.07)",
        float: "0 17px 34px rgba(0, 0, 0, 0.13)",
      },
      letterSpacing: {
        tighter: "-0.055em",
        tight: "-0.04em",
      },
    },
  },
  plugins: [],
} satisfies Config;
