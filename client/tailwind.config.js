/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        teal: {
          50: "#EEF7F6",
          100: "#D7EBE9",
          200: "#AFD7D2",
          300: "#7FBEB6",
          400: "#4FA298",
          500: "#2E8880",
          600: "#1F6F6B",
          700: "#175854",
          800: "#12433F",
          900: "#0C2E2B",
        },
        amber: {
          50: "#FFF8EC",
          100: "#FEEBC7",
          200: "#FDD68F",
          300: "#FBBE58",
          400: "#F2A93B",
          500: "#E1912A",
          600: "#C1751C",
          700: "#985913",
        },
        ink: {
          50: "#F7F7F5",
          100: "#EDECE8",
          400: "#6B7270",
          600: "#3D4341",
          800: "#222624",
          900: "#171A19",
        },
      },
      fontFamily: {
        display: ["Sora", "system-ui", "sans-serif"],
        body: ["Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 2px 10px rgba(23, 88, 84, 0.06), 0 8px 24px rgba(23, 88, 84, 0.06)",
        card: "0 1px 2px rgba(23,88,84,0.05), 0 6px 18px rgba(23,88,84,0.08)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
    },
  },
  plugins: [],
};
