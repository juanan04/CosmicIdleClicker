/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                'cosmic-bg': '#050510',
                'cosmic-primary': '#00f0ff',
                'cosmic-secondary': '#7000ff',
                'cosmic-accent': '#ff0055',
                'cosmic-text': '#e0e0ff',
                'cosmic-panel': 'rgba(20, 20, 40, 0.8)',
            },
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
                mono: ['Fira Code', 'monospace'],
            },
        },
    },
    plugins: [],
}
