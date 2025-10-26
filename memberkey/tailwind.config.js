const themeConfig = require('./theme.config.js');

/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./components/**/*.{js,vue,ts}",
        "./layouts/**/*.vue",
        "./pages/**/*.vue",
        "./plugins/**/*.{js,ts}",
        "./app.vue",
        "./error.vue"
    ],
    theme: {
        extend: {
            colors: themeConfig.colors,
            fontFamily: themeConfig.fontFamily,
            borderRadius: themeConfig.borderRadius,
            boxShadow: themeConfig.boxShadow,
        },
    },
    plugins: [],
}; 