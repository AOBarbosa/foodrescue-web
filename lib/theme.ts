'use client'

import { ptBR } from '@mui/material/locale'
import { createTheme } from '@mui/material/styles'

import { instance } from '@/instances'

/**
 * Application theme; the palette comes from the instance. Components are styled here (palette, shape, component
 * defaults), never one by one at the call site. `ptBR` translates the texts
 * built into MUI components (e.g. pagination labels).
 */
export const theme = createTheme(
  {
    cssVariables: true,
    palette: {
      primary: { main: instance.palette.primary, contrastText: '#ffffff' },
      secondary: { main: instance.palette.secondary, contrastText: '#ffffff' },
      background: { default: instance.palette.background, paper: '#ffffff' },
    },
    shape: { borderRadius: 10 },
    typography: {
      fontFamily: 'var(--font-geist-sans), system-ui, sans-serif',
      h1: { fontWeight: 700 },
      h2: { fontWeight: 700 },
      h3: { fontWeight: 700 },
      h4: { fontWeight: 700 },
      h5: { fontWeight: 600 },
      h6: { fontWeight: 600 },
      button: { textTransform: 'none', fontWeight: 600 },
    },
    components: {
      MuiButton: { defaultProps: { disableElevation: true } },
      MuiCard: { defaultProps: { variant: 'outlined' } },
      MuiTextField: { defaultProps: { fullWidth: true } },
    },
  },
  ptBR
)
