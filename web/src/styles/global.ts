import '@fontsource-variable/inter'
import { globalCss } from './stitches.config'

export const applyGlobalStyles = globalCss({
  '*, *::before, *::after': { boxSizing: 'border-box' },
  'html, body, #root': { height: '100%' },
  body: { margin: 0, background: '$bgPage', color: '$text', fontFamily: '$body', fontSize: '$md', lineHeight: 1.4 },
  'h1, h2, p, dl, dd, ul': { margin: 0 },
  'button, input': { font: 'inherit', color: 'inherit' },
  '@media (prefers-reduced-motion: reduce)': {
    '*, *::before, *::after': { animationDuration: '0.01ms !important', transitionDuration: '0.01ms !important' },
  },
})
