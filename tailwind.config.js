/** @type {import('tailwindcss').Config} */
/* CarUnity palette: emerald green accent on neutral charcoal surfaces */
module.exports = {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx,js,jsx}"],
  theme: {
    extend: {
      // Text one pixel larger than Tailwind's default scale (readability); spacing stays the same
      fontSize: {
        xs: ['0.8125rem', { lineHeight: '1.125rem' }],   // 13px (was 12)
        sm: ['0.9375rem', { lineHeight: '1.375rem' }],   // 15px (was 14)
        base: ['1.0625rem', { lineHeight: '1.625rem' }], // 17px (was 16)
        lg: ['1.1875rem', { lineHeight: '1.75rem' }],    // 19px (was 18)
        xl: ['1.3125rem', { lineHeight: '1.875rem' }],   // 21px (was 20)
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)'
      },
      colors: {
        /* Design code tokens (docs/DESIGN_CODE.md). New and reworked sections use only these. */
        page: 'rgb(var(--cu-page) / <alpha-value>)',
        surface: 'rgb(var(--cu-surface) / <alpha-value>)',
        raised: 'rgb(var(--cu-raised) / <alpha-value>)',
        line: 'rgb(var(--cu-line) / <alpha-value>)',
        ink: {
          DEFAULT: 'rgb(var(--cu-ink) / <alpha-value>)',
          2: 'rgb(var(--cu-ink-2) / <alpha-value>)',
          3: 'rgb(var(--cu-ink-3) / <alpha-value>)'
        },
        brand: {
          DEFAULT: 'rgb(var(--cu-brand) / <alpha-value>)',
          hover: 'rgb(var(--cu-brand-hover) / <alpha-value>)',
          text: 'rgb(var(--cu-brand-text) / <alpha-value>)'
        },
        electric: 'rgb(var(--cu-electric) / <alpha-value>)',
        /* Brand palette — charcoal surfaces with the emerald green accent */
        /* 300–700 follow the theme (index.css --em-*): bright on dark, deeper on light so white text
           on green and green text on white stay readable */
        emerald: {
          50: '#ecfdf5', 100: '#d1fae5', 200: '#a7f3d0',
          300: 'rgb(var(--em-300) / <alpha-value>)', 400: 'rgb(var(--em-400) / <alpha-value>)', 500: 'rgb(var(--em-500) / <alpha-value>)',
          600: 'rgb(var(--em-600) / <alpha-value>)', 700: 'rgb(var(--em-700) / <alpha-value>)',
          800: '#065f46', 900: '#064e3b', 950: '#022c22'
        },
        green: {
          50: '#ecfdf5', 100: '#d1fae5', 200: '#a7f3d0',
          300: 'rgb(var(--em-300) / <alpha-value>)', 400: 'rgb(var(--em-400) / <alpha-value>)', 500: 'rgb(var(--em-500) / <alpha-value>)',
          600: 'rgb(var(--em-600) / <alpha-value>)', 700: 'rgb(var(--em-700) / <alpha-value>)',
          800: '#065f46', 900: '#064e3b', 950: '#022c22'
        },
        /* Neutral charcoal ramp: 950 page, 900 tiles, 800 fields, 700 borders */
        slate: {
          50: '#f7f7f8', 100: '#f0f0f2', 200: '#dedee4', 300: '#c7c7cf',
          400: '#9a9aa5', 500: '#5b5c68', 600: '#3a3b45', 700: '#292a32',
          800: '#2a2b33', 900: '#1b1b22', 950: '#101014'
        },
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))'
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))'
        },
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))'
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))'
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))'
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))'
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))'
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        chart: {
          '1': 'hsl(var(--chart-1))',
          '2': 'hsl(var(--chart-2))',
          '3': 'hsl(var(--chart-3))',
          '4': 'hsl(var(--chart-4))',
          '5': 'hsl(var(--chart-5))'
        },
        sidebar: {
          DEFAULT: 'hsl(var(--sidebar-background))',
          foreground: 'hsl(var(--sidebar-foreground))',
          primary: 'hsl(var(--sidebar-primary))',
          'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
          accent: 'hsl(var(--sidebar-accent))',
          'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
          border: 'hsl(var(--sidebar-border))',
          ring: 'hsl(var(--sidebar-ring))'
        }
      },
      keyframes: {
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' }
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' }
        }
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out'
      }
    }
  },
  plugins: [require("tailwindcss-animate")],
}
