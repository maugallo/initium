/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: require("./src/theme/colors.json"),
      spacing: { page: "20px", touch: "48px", action: "56px" },
      borderRadius: { control: "12px", panel: "16px" },
      fontSize: {
        display: ["36px", "42px"],
        title: ["28px", "34px"],
        heading: ["20px", "26px"],
        body: ["16px", "22px"],
        label: ["14px", "20px"],
        caption: ["12px", "16px"],
      },
    },
  },
  plugins: [],
};

