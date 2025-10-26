/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    './src/**/*.{ts,tsx}',
    './src/sidepanel/**/*.{ts,tsx}',
    './src/sidepanel/v2/**/*.{ts,tsx}',
    './src/sidepanel/v2/components/**/*.{ts,tsx}',
    './src/sidepanel/components/ui/**/*.{ts,tsx}',
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        'background-alt': "hsl(var(--background-alt))",
        foreground: "hsl(var(--foreground))",
        brand: "hsl(var(--brand))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        // EnableOS green palette
        emerald: {
          50: "hsl(var(--emerald-50))",
          100: "hsl(var(--emerald-100))",
          200: "hsl(var(--emerald-200))",
          300: "hsl(var(--emerald-300))",
          400: "hsl(var(--emerald-400))",
          500: "hsl(var(--emerald-500))",
          600: "hsl(var(--emerald-600))",
          700: "hsl(var(--emerald-700))",
          800: "hsl(var(--emerald-800))",
          900: "hsl(var(--emerald-900))",
          950: "hsl(var(--emerald-950))",
        },
        // Neutral grays for better contrast
        neutral: {
          50: "hsl(var(--neutral-50))",
          100: "hsl(var(--neutral-100))",
          200: "hsl(var(--neutral-200))",
          300: "hsl(var(--neutral-300))",
          400: "hsl(var(--neutral-400))",
          500: "hsl(var(--neutral-500))",
          600: "hsl(var(--neutral-600))",
          700: "hsl(var(--neutral-700))",
          800: "hsl(var(--neutral-800))",
          900: "hsl(var(--neutral-900))",
          950: "hsl(var(--neutral-950))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      // Typography scale optimized for readability
      fontSize: {
        xs: ['0.75rem', { lineHeight: '1rem', letterSpacing: '0.025em' }],
        sm: ['0.875rem', { lineHeight: '1.25rem', letterSpacing: '0.015em' }],
        base: ['1rem', { lineHeight: '1.5rem', letterSpacing: '0.01em' }],
        lg: ['1.125rem', { lineHeight: '1.75rem', letterSpacing: '0.005em' }],
        xl: ['1.25rem', { lineHeight: '1.75rem', letterSpacing: '0' }],
        '2xl': ['1.5rem', { lineHeight: '2rem', letterSpacing: '-0.005em' }],
        '3xl': ['1.875rem', { lineHeight: '2.25rem', letterSpacing: '-0.01em' }],
        '4xl': ['2.25rem', { lineHeight: '2.5rem', letterSpacing: '-0.015em' }],
      },
      // Font families for EnableOS design system
      fontFamily: {
        'serif': ['Georgia', 'Cambria', 'Times New Roman', 'Times', 'serif'],
        'heading': ['"Instrument Serif"', 'Georgia', 'Cambria', 'Times New Roman', 'Times', 'serif'],
        'sans': ['ui-sans-serif', 'system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', '"Helvetica Neue"', 'Arial', 'sans-serif'],
        'mono': ['ui-monospace', 'SFMono-Regular', '"SF Mono"', 'Consolas', '"Liberation Mono"', 'Menlo', 'monospace'],
      },
      // Enhanced spacing for better rhythm
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '128': '32rem',
      },
      // Accessibility-focused focus ring
      ringWidth: {
        3: '3px',
      },
      // Better box shadows for depth
      boxShadow: {
        'sm': '0 1px 2px 0 rgb(0 0 0 / 0.05)',
        'DEFAULT': '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
        'md': '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
        'lg': '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
        'xl': '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
        '2xl': '0 25px 50px -12px rgb(0 0 0 / 0.25)',
        'inner': 'inset 0 2px 4px 0 rgb(0 0 0 / 0.05)',
        'focus': '0 0 0 3px hsl(var(--emerald-500) / 0.1)',
        'focus-visible': '0 0 0 2px hsl(var(--background)), 0 0 0 4px hsl(var(--emerald-500))',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
      },
      keyframes: {
        "accordion-down": {
          from: { height: 0 },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: 0 },
        },
        "float": {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
        "pulse-glow": {
          "0%, 100%": { 
            boxShadow: "0 0 20px rgba(4, 120, 87, 0.25)",
            opacity: "0.7"
          },
          "50%": { 
            boxShadow: "0 0 40px rgba(4, 120, 87, 0.45)",
            opacity: "0.85"
          },
          'paw-walk': {
            '0%': { transform: 'translate(0, 0) rotate(0deg)', opacity: '0' },
            '20%': { transform: 'translate(0, -1vw) rotate(5deg)', opacity: '1' },
                      '60%': { transform: 'translate(2vw, -0.5vw) rotate(3deg)', opacity: '0.7' },
          '100%': { transform: 'translate(3vw, 0) rotate(0deg)', opacity: '0' }
        },
        'paw-walk-trail': {
          '0%': { transform: 'scale(0.8) rotate(-5deg)', opacity: '0' },
          '20%': { transform: 'scale(1) rotate(0deg)', opacity: '0.9' },
          '40%': { transform: 'scale(0.95) rotate(3deg)', opacity: '0.7' },
          '60%': { transform: 'scale(0.9) rotate(1deg)', opacity: '0.5' },
          '80%': { transform: 'scale(0.8) rotate(-2deg)', opacity: '0.3' },
          '100%': { transform: 'scale(0.7) rotate(0deg)', opacity: '0' }
        },
        'paw-walk-trail-left': {
          '0%': { transform: 'scale(0.8) rotate(-8deg)', opacity: '0' },
          '20%': { transform: 'scale(1) rotate(-3deg)', opacity: '0.9' },
          '40%': { transform: 'scale(0.95) rotate(1deg)', opacity: '0.7' },
          '60%': { transform: 'scale(0.9) rotate(-1deg)', opacity: '0.5' },
          '80%': { transform: 'scale(0.8) rotate(-4deg)', opacity: '0.3' },
          '100%': { transform: 'scale(0.7) rotate(-2deg)', opacity: '0' }
        },
        'paw-walk-trail-right': {
          '0%': { transform: 'scale(0.8) rotate(8deg)', opacity: '0' },
          '20%': { transform: 'scale(1) rotate(3deg)', opacity: '0.9' },
          '40%': { transform: 'scale(0.95) rotate(-1deg)', opacity: '0.7' },
          '60%': { transform: 'scale(0.9) rotate(1deg)', opacity: '0.5' },
          '80%': { transform: 'scale(0.8) rotate(4deg)', opacity: '0.3' },
          '100%': { transform: 'scale(0.7) rotate(2deg)', opacity: '0' }
        }

        },
        "slide-in-right": {
          "0%": { transform: "translateX(100%)", opacity: "0" },
          "100%": { transform: "translateX(0)", opacity: "1" },
        },
        "slide-in-left": {
          "0%": { transform: "translateX(-100%)", opacity: "0" },
          "100%": { transform: "translateX(0)", opacity: "1" },
        },
        "fade-in-up": {
          "0%": { transform: "translateY(20px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        "drop-from-bottom": {
          "0%": { transform: "translateY(0)", opacity: "1" },
          "100%": { transform: "translateY(20px)", opacity: "0" },
        },
        "slide-in-from-top": {
          "0%": { transform: "translateY(-20px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        "shimmer": {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(100%)" }
        },
        "scale-in": {
          "0%": { 
            opacity: "0", 
            transform: "scale(0.95)" 
          },
          "100%": { 
            opacity: "1", 
            transform: "scale(1)" 
          }
        },
        "typing-dot": {
          "0%, 60%, 100%": { 
            transform: "translateY(0)" 
          },
          "30%": { 
            transform: "translateY(-6px)" 
          }
        },
        "slide-in-smooth": {
          "0%": {
            opacity: "0",
            transform: "translateY(8px) scale(0.98)"
          },
          "100%": {
            opacity: "1",
            transform: "translateY(0) scale(1)"
          }
        },
        "pulse-subtle": {
          "0%, 100%": { 
            opacity: "1", 
            transform: "scale(1)" 
          },
          "50%": { 
            opacity: "0.95", 
            transform: "scale(1.005)" 
          }
        },
        "list-cycle": {
          "0%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-60px)" },
          "51%": { transform: "translateY(0)" },
        },
        "list-move-down": {
          "0%": { transform: "translateY(0)" },
          "100%": { transform: "translateY(-60px)" },
        },
        "list-slide-in": {
          "0%": { transform: "translateY(-60px)" },
          "100%": { transform: "translateY(0)" },
        },
        "brand-glow": {
          "0%, 100%": { 
            boxShadow: "0 0 10px rgba(4, 120, 87, 0.25)",
            borderColor: "hsl(162, 93%, 24%)"
          },
          "50%": { 
            boxShadow: "0 0 20px rgba(4, 120, 87, 0.45)",
            borderColor: "hsl(162, 93%, 28%)"
          },
        },
        "moving-light": {
          "0%": { 
            transform: "translateX(-100%) rotate(45deg)",
            opacity: "0"
          },
          "20%": { 
            opacity: "0.8"
          },
          "80%": { 
            opacity: "0.8"
          },
          "100%": { 
            transform: "translateX(200%) rotate(45deg)",
            opacity: "0"
          },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "float": "float 3s ease-in-out infinite",
        "pulse-glow": "pulse-glow 2s ease-in-out infinite",
        "slide-in-right": "slide-in-right 0.5s ease-out",
        "slide-in-left": "slide-in-left 0.5s ease-out",
        "fade-in-up": "fade-in-up 0.6s ease-out",
        "brand-glow": "brand-glow 2s ease-in-out infinite",
        "moving-light": "moving-light 4s ease-in-out infinite",
        "drop-from-bottom": "drop-from-bottom 0.3s ease-out",
        "slide-in-from-top": "slide-in-from-top 0.3s ease-out",
        "list-cycle": "list-cycle 3s ease-in-out infinite",
        "list-move-down": "list-move-down 0.3s ease-out",
        "list-slide-in": "list-slide-in 0.3s ease-out",
        'paw-walk': 'paw-walk 1.5s ease-in-out forwards',
        'paw-walk-trail': 'paw-walk-trail 2s ease-in-out forwards',
        'paw-walk-trail-left': 'paw-walk-trail-left 2s ease-in-out forwards',
        'paw-walk-trail-right': 'paw-walk-trail-right 2s ease-in-out forwards',
        "shimmer": "shimmer 2s infinite",
        "scale-in": "scale-in 0.3s ease-out",
        "typing-dot": "typing-dot 1.4s ease-in-out infinite",
        "slide-in-smooth": "slide-in-smooth 0.3s cubic-bezier(0.4, 0.0, 0.2, 1)",
        "pulse-subtle": "pulse-subtle 2s ease-in-out infinite"
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} 