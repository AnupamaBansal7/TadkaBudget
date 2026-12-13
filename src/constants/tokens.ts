/**
 * TadkaBudget Warm Pastel Kitchen Palette.
 * Pure platform-agnostic design tokens.
 */
export const Palette = {
  background: '#FFFDF7',
  backgroundSoft: '#FFF7E6',
  surface: '#FFFFFF',
  surfaceTinted: '#FAF6ED',
  border: '#F2E8D5',
  borderStrong: '#E4D5BA',

  primary: '#7FB069',
  primarySoft: '#F2F8EE',
  primaryBorder: '#C4DFB5',
  primaryDark: '#679851',

  secondary: '#F4C430',
  secondarySoft: '#FFFBEB',
  secondaryBorder: '#FDE68A',
  secondaryDark: '#B78103',

  accent: '#E07A5F',
  accentSoft: '#FDF2EE',
  accentBorder: '#F5BCAE',
  accentDark: '#C75E42',

  text: '#2D2424',
  textMuted: '#6E5F5F',
  textSubtle: '#9E8F8F',
  white: '#FFFFFF',
} as const;

export const Radii = {
  sm: 12,
  md: 16,
  lg: 20,
  bento: 24,
  pill: 999,
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;
