/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Privacy-first gaming palette — deep nights with neon accents
        midnight: {
          950: '#05060d',
          900: '#0a0d1a',
          800: '#0f1426',
          700: '#161c33',
          600: '#1d2440',
        },
        neon: {
          cyan:   '#22d3ee',
          mint:   '#34d399',
          violet: '#8b5cf6',
          pink:   '#ec4899',
          gold:   '#f59e0b',
          gem:    '#10b981',
          bomb:   '#ef4444',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        glow:     '0 0 30px rgba(34,211,238,0.25)',
        gem:      '0 0 25px rgba(16,185,129,0.55)',
        bomb:     '0 0 25px rgba(239,68,68,0.55)',
        glass:    '0 8px 32px 0 rgba(0,0,0,0.45)',
      },
      backgroundImage: {
        'grid-faint':
          'linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)',
      },
      backgroundSize: {
        grid: '32px 32px',
      },
      animation: {
        'pulse-slow': 'pulse 4s ease-in-out infinite',
        'float':      'float 6s ease-in-out infinite',
        'shimmer':    'shimmer 2.4s linear infinite',
      },
      keyframes: {
        float: {
          '0%,100%': { transform: 'translateY(0px)' },
          '50%':     { transform: 'translateY(-6px)' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
};
