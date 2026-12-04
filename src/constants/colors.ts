export interface ColorScheme {
  // Brand Backgrounds
  background: string;
  backgroundSecondary: string;
  backgroundTertiary: string;

  // Purples & Accents
  primary: string;
  primaryLight: string;
  primaryDark: string;
  secondary: string;
  lavender: string;
  lavenderLight: string;
  neonMint: string;
  accent: string;
  accentDark: string;

  // Glassmorphic Surfaces
  glassBg: string;
  glassBgElevated: string;
  glassBorder: string;
  glassBorderHighlight: string;
  card: string;
  surface: string;
  surfaceVariant: string;
  border: string;

  // Typography
  text: string;
  textSecondary: string;
  textMuted: string;
  textInverse: string;

  // System States
  error: string;
  success: string;
  warning: string;
  info: string;

  // Glowing Nutrient Colors
  protein: string;
  proteinBg: string;
  proteinGlow: string;
  carbs: string;
  carbsBg: string;
  carbsGlow: string;
  fat: string;
  fatBg: string;
  fatGlow: string;
  fibre: string;
  fibreBg: string;
  fibreGlow: string;
  water: string;
  waterBg: string;
  waterGlow: string;

  // UI Specific
  shadow: string;
  tabBarBg: string;
  tabBarBorder: string;
  tabBarActive: string;
  tabBarInactive: string;
  orbOuterGlow: string;
}

export const darkColors: ColorScheme = {
  // Reference: Futuristic Deep Purple & Violet
  background: '#100B24',
  backgroundSecondary: '#1B1238',
  backgroundTertiary: '#241848',

  primary: '#7955E8',
  primaryLight: '#9475F2',
  primaryDark: '#5E38CE',
  secondary: '#1B1238',
  lavender: '#B8A1FF',
  lavenderLight: '#D6C7FF',
  neonMint: '#83F5C5',
  accent: '#83F5C5',
  accentDark: '#4EE2A7',

  glassBg: 'rgba(27, 18, 56, 0.72)',
  glassBgElevated: 'rgba(38, 25, 76, 0.82)',
  glassBorder: 'rgba(184, 161, 255, 0.16)',
  glassBorderHighlight: 'rgba(184, 161, 255, 0.32)',
  card: 'rgba(27, 18, 56, 0.75)',
  surface: '#1B1238',
  surfaceVariant: 'rgba(42, 28, 84, 0.6)',
  border: 'rgba(184, 161, 255, 0.14)',

  text: '#F7F4FF',
  textSecondary: '#B8A1FF',
  textMuted: '#A9A0C5',
  textInverse: '#100B24',

  error: '#FF6B8B',
  success: '#83F5C5',
  warning: '#FFC253',
  info: '#70A6FF',

  // Glowing Macro Palette
  protein: '#FF708F',
  proteinBg: 'rgba(255, 112, 143, 0.14)',
  proteinGlow: 'rgba(255, 112, 143, 0.4)',

  carbs: '#70A6FF',
  carbsBg: 'rgba(112, 166, 255, 0.14)',
  carbsGlow: 'rgba(112, 166, 255, 0.4)',

  fat: '#FFC253',
  fatBg: 'rgba(255, 194, 83, 0.14)',
  fatGlow: 'rgba(255, 194, 83, 0.4)',

  fibre: '#83F5C5',
  fibreBg: 'rgba(131, 245, 197, 0.14)',
  fibreGlow: 'rgba(131, 245, 197, 0.4)',

  water: '#58D9F5',
  waterBg: 'rgba(88, 217, 245, 0.14)',
  waterGlow: 'rgba(88, 217, 245, 0.4)',

  shadow: 'rgba(121, 85, 232, 0.25)',
  tabBarBg: 'rgba(16, 11, 36, 0.88)',
  tabBarBorder: 'rgba(184, 161, 255, 0.18)',
  tabBarActive: '#83F5C5',
  tabBarInactive: '#A9A0C5',
  orbOuterGlow: 'rgba(121, 85, 232, 0.35)',
};

// Light mode fallback with refined lavender-tinted elegance
export const lightColors: ColorScheme = {
  background: '#F7F4FF',
  backgroundSecondary: '#EDE8FD',
  backgroundTertiary: '#E3DCFC',

  primary: '#7955E8',
  primaryLight: '#9475F2',
  primaryDark: '#5E38CE',
  secondary: '#EDE8FD',
  lavender: '#7955E8',
  lavenderLight: '#9475F2',
  neonMint: '#10B981',
  accent: '#7955E8',
  accentDark: '#5E38CE',

  glassBg: 'rgba(255, 255, 255, 0.85)',
  glassBgElevated: 'rgba(255, 255, 255, 0.95)',
  glassBorder: 'rgba(121, 85, 232, 0.15)',
  glassBorderHighlight: 'rgba(121, 85, 232, 0.3)',
  card: 'rgba(255, 255, 255, 0.9)',
  surface: '#FFFFFF',
  surfaceVariant: 'rgba(237, 232, 253, 0.6)',
  border: 'rgba(121, 85, 232, 0.14)',

  text: '#1B1238',
  textSecondary: '#5A4A85',
  textMuted: '#8F82B2',
  textInverse: '#F7F4FF',

  error: '#EF4444',
  success: '#10B981',
  warning: '#F59E0B',
  info: '#3B82F6',

  protein: '#E11D48',
  proteinBg: 'rgba(225, 29, 72, 0.1)',
  proteinGlow: 'rgba(225, 29, 72, 0.25)',

  carbs: '#2563EB',
  carbsBg: 'rgba(37, 99, 235, 0.1)',
  carbsGlow: 'rgba(37, 99, 235, 0.25)',

  fat: '#D97706',
  fatBg: 'rgba(217, 119, 6, 0.1)',
  fatGlow: 'rgba(217, 119, 6, 0.25)',

  fibre: '#059669',
  fibreBg: 'rgba(5, 150, 105, 0.1)',
  fibreGlow: 'rgba(5, 150, 105, 0.25)',

  water: '#0284C7',
  waterBg: 'rgba(2, 132, 199, 0.1)',
  waterGlow: 'rgba(2, 132, 199, 0.25)',

  shadow: 'rgba(121, 85, 232, 0.12)',
  tabBarBg: 'rgba(255, 255, 255, 0.92)',
  tabBarBorder: 'rgba(121, 85, 232, 0.14)',
  tabBarActive: '#7955E8',
  tabBarInactive: '#8F82B2',
  orbOuterGlow: 'rgba(121, 85, 232, 0.2)',
};
