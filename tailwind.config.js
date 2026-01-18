/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // PUVM Zone Colors (from user's mind map)
        puvm: {
          philosophy: {
            DEFAULT: '#dc2626', // Red
            light: '#fca5a5',
            dark: '#991b1b',
            border: '#ef4444'
          },
          utility: {
            DEFAULT: '#16a34a', // Green
            light: '#86efac',
            dark: '#166534',
            border: '#22c55e'
          },
          value: {
            DEFAULT: '#374151', // Gray/Black (center)
            light: '#9ca3af',
            dark: '#1f2937',
            border: '#6b7280'
          },
          marketing: {
            DEFAULT: '#2563eb', // Blue
            light: '#93c5fd',
            dark: '#1d4ed8',
            border: '#3b82f6'
          },
          personal: {
            DEFAULT: '#9333ea', // Purple
            light: '#d8b4fe',
            dark: '#7e22ce',
            border: '#a855f7'
          }
        },
        // Edge types
        edge: {
          parent: '#374151',      // Solid parent-child
          cosubstantial: '#6366f1', // Thick bidirectional
          weak: '#9ca3af',        // Dashed weak connection
          dependency: '#f59e0b'   // Dotted dependency
        },
        // App theme
        canvas: {
          bg: '#0f0f1a',
          surface: '#1a1a2e',
          border: '#2d2d44'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace']
      }
    },
  },
  plugins: [],
}
