import { Platform } from 'react-native';

export const tokens = {
  light: {
    background: '#ffffff',
    text: '#111111',
    primary: '#4ade80',
  },
  // Stessa palette di Frontend-nextjs/styles/themes/dark.css (tema predefinito della PWA)
  dark: {
    background: '#16161d', // --c-bg
    card: '#22242f', // --c-bg-alt
    text: '#eff3fb', // --c-text
    muted: '#a9afbc', // --c-text-secondary
    border: '#3f3f46', // zinc-700, bordo delle card
    primary: '#3ad9a2', // --c-primary
    primaryDark: '#26926c', // --c-primary-dark
    danger: '#ea7175', // --c-danger
  },
  emerald: {
    background: '#022c22',
    text: '#a7f3d0',
    primary: '#10b981',
  },
};

export type ThemeName = keyof typeof tokens;

export const useThemeTokens = (mode: ThemeName = 'light') => tokens[mode];

// Colori usati dalle schermate: l'app è solo scura
const { background, card, text, muted, border, primary, primaryDark, danger } = tokens.dark;

export const COLORS = {
  bg: background,
  card,
  border,
  text,
  muted,
  primary,
  primaryDark,
  onPrimary: background,
  green: primary,
  red: danger,
  greenSoft: 'rgba(58,217,162,0.14)',
  greenBorder: 'rgba(58,217,162,0.35)',
  redSoft: 'rgba(234,113,117,0.14)',
  redBorder: 'rgba(234,113,117,0.35)',
};

// Monospace di sistema, come i testi "terminal" della PWA: solo importi, date ed etichette piccole
const MONO = Platform.select({ ios: 'Menlo', default: 'monospace' });

export const TYPE = {
  label: {
    fontFamily: MONO,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: COLORS.muted,
  },
  mono: { fontFamily: MONO },
} as const;
