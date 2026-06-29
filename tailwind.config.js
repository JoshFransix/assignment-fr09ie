const path = require('path');

const projectRoot = process.cwd();

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    path.join(projectRoot, 'src/**/*.{js,jsx,ts,tsx}').replace(/\\/g, '/'),
    path.join(projectRoot, 'public/index.html').replace(/\\/g, '/'),
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        poppins: ['Poppins', 'Inter', 'sans-serif'],
        arial: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        primary: '#6366f1',
        'primary-hover': '#818cf8',
        cyan: '#22d3ee',
        'cyan-dark': '#0891b2',
        'button-text': '#a5b4fc',
        'border-light': '#334155',
        background: '#0b1120',
        'primary-theme': '#6366f1',
        action: '#4f46e5',
        'cyan-header': '#0f172a',
        'blue-header': '#6366f1',
        'black-light-header': '#1e293b',
        'blue-dark-text': '#94a3b8',
        'wallet-overlay': '#7c3aed',
        'modal-bg': '#0f172a',
        'footer-bg': '#030712',
        'footer-sub': '#000000',
        surface: '#1e293b',
        'surface-elevated': '#273449',
        muted: '#94a3b8',
      },
      width: {
        sidebar: '300px',
      },
      backgroundImage: {
        'brand-gradient':
          'linear-gradient(135deg, #020617 0%, #0f172a 40%, #1e1b4b 100%)',
        'mesh-gradient':
          'radial-gradient(at 40% 20%, rgb(99 102 241 / 0.18) 0px, transparent 50%), radial-gradient(at 80% 0%, rgb(34 211 238 / 0.08) 0px, transparent 50%), radial-gradient(at 0% 80%, rgb(139 92 246 / 0.1) 0px, transparent 50%), linear-gradient(180deg, #0b1120 0%, #0f172a 50%, #111827 100%)',
        'header-gradient': 'linear-gradient(90deg, #020617 0%, #0f172a 100%)',
        'header-banner': "url('../assets/img/bg-img.png')",
        'wallet-select': "url('../assets/img/select-wallet-bg.png')",
        'wallet-dash': "url('../assets/img/wallet-dash-bg.png')",
      },
      boxShadow: {
        soft: '0 4px 24px -4px rgb(0 0 0 / 0.45)',
        card: '0 8px 32px -8px rgb(0 0 0 / 0.55)',
        glow: '0 0 40px -8px rgb(99 102 241 / 0.45)',
      },
      keyframes: {
        rotation: {
          from: { transform: 'rotate(0deg)' },
          to: { transform: 'rotate(359deg)' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        slideInRight: {
          from: { opacity: '0', transform: 'translateX(16px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '200% 0' },
          '100%': { backgroundPosition: '-200% 0' },
        },
      },
      animation: {
        rotation: 'rotation 2s linear infinite',
        'fade-in': 'fadeIn 0.45s ease-out forwards',
        'slide-up': 'slideUp 0.5s ease-out forwards',
        'slide-in-right': 'slideInRight 0.5s ease-out forwards',
        float: 'float 5s ease-in-out infinite',
        shimmer: 'shimmer 2.5s linear infinite',
      },
    },
  },
  plugins: [],
};
