import { createStitches } from '@stitches/react'

/** Tokens medidos nas telas do desafio. Ajuste aqui quando o style guide chegar. */
export const { styled, globalCss, keyframes } = createStitches({
  theme: {
    colors: {
      primary600: '#0062C7',
      primary700: '#004F9F',
      primary100: '#E0F0FF',
      bgPage: '#F1F2F6',
      surface: '#FFFFFF',
      text: '#111827',
      textMuted: '#5B6B7F',
      required: '#B45309',
      danger: '#B42318',
      dangerBg: '#FEF3F2',
      success: '#067647',
      border: '#D0D5DD',
      control: '#7A8699',
    },
    fonts: { body: "'Inter Variable', Inter, system-ui, sans-serif" },
    fontSizes: { xs: '11px', sm: '14px', md: '16px', lg: '20px' },
    radii: { md: '6px', full: '999px' },
    space: { 1: '4px', 2: '8px', 3: '12px', 4: '16px', 5: '20px', 6: '24px', 8: '32px' },
    shadows: { overlay: '0 12px 32px rgba(17, 24, 39, 0.18)' },
    zIndices: { bar: 1, overlay: 10, popover: 20, toast: 30 },
  },
  media: {
    mobile: '(max-width: 640px)',
    tablet: '(max-width: 960px)',
  },
})

export const focusRing = { outline: '2px solid $colors$primary600', outlineOffset: '2px' }
