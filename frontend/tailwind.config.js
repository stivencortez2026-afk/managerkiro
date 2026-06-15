/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#121110',
        fg: '#f5f4ef',
        surface: '#24231f',
        'surface-elevated': '#2d2c27',
        muted: '#a5a299',
        accent: '#d97757',
        'input-bg': '#201f1c',
        border: 'rgba(245, 244, 239, 0.12)',
        'border-accent': 'rgba(217, 119, 87, 0.42)',
      },
      fontFamily: {
        sans: ['Inter', 'DM Sans', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      borderRadius: {
        card: '8px',
        btn: '18px',
        input: '4px',
      },
      boxShadow: {
        card: '0 14px 34px rgba(0, 0, 0, 0.32)',
        glow: '0 0 20px rgba(217, 119, 87, 0.3)',
        'glow-strong': '0 0 30px rgba(217, 119, 87, 0.5)',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease forwards',
        'slide-up': 'slideUp 0.3s ease forwards',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(18px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
