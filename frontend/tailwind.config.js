/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary:   "var(--color-primary)",
        accent:    "var(--color-accent)",
        canvas:    "var(--color-canvas)",
        surface:   "var(--color-surface)",
        card:      "var(--color-surface)",
        border:    "var(--color-border)",
        secondary: "var(--color-secondary)",
        muted:     "var(--color-muted)",
        green:     "#10B981",
        "bst-blue":  "#4F46E5",
        "bst-gold":  "#38BDF8",
        "att-green": "#2E7D32",
        "att-yellow":"#EAB308",
        "att-peach": "#FDBA8C",
        "att-orange":"#EA580C",
        "att-red":   "#DC2626",
      },
      fontFamily: {
        display: ["'Plus Jakarta Sans'", "sans-serif"],
        ui:      ["'Plus Jakarta Sans'", "sans-serif"],
        mono:    ["'JetBrains Mono'", "monospace"],
      },
      borderRadius: {
        xl2: "16px",
        xl3: "20px",
      },
      boxShadow: {
        card: "0 1px 3px 0 rgba(0,0,0,0.06), 0 1px 2px -1px rgba(0,0,0,0.04)",
        "card-md": "0 4px 12px 0 rgba(0,0,0,0.08)",
      },
    },
  },
  plugins: [],
};
