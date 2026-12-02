/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/App.jsx",
    "./src/main.jsx",
    "./src/components/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        blackout: {
          bg: '#030503',
          card: '#080d08',
          border: '#133513',
          darker: '#010301',
          surface: '#0b130b'
        },
        terminal: {
          green: '#39FF14',
          dimGreen: '#13A347',
          darkGreen: '#0d5c28',
          glow: 'rgba(57, 255, 20, 0.45)',
          red: '#FF3030',
          redGlow: 'rgba(255, 48, 48, 0.55)',
          amber: '#FFB000',
          cyan: '#00F0FF'
        }
      },
      fontFamily: {
        pixel: ['"Press Start 2P"', 'monospace'],
        vt: ['"VT323"', 'monospace'],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'ui-monospace', 'monospace'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'terminal-glow': '0 0 15px rgba(57, 255, 20, 0.35)',
        'terminal-glow-lg': '0 0 30px rgba(57, 255, 20, 0.5)',
        'red-alert': '0 0 25px rgba(255, 48, 48, 0.65)',
        'inner-glow': 'inset 0 0 15px rgba(57, 255, 20, 0.2)',
      },
      animation: {
        'scanline': 'scanline 8s linear infinite',
        'pulse-fast': 'pulse 1s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'flicker': 'flicker 0.15s infinite',
        'glitch': 'glitch 0.3s ease-in-out infinite alternate',
      },
      keyframes: {
        scanline: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(1000%)' },
        },
        flicker: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.88' },
        },
        glitch: {
          '0%': { transform: 'translate(0)' },
          '20%': { transform: 'translate(-2px, 2px)' },
          '40%': { transform: 'translate(-2px, -2px)' },
          '60%': { transform: 'translate(2px, 2px)' },
          '80%': { transform: 'translate(2px, -2px)' },
          '100%': { transform: 'translate(0)' },
        }
      }
    },
  },
  plugins: [],
}
