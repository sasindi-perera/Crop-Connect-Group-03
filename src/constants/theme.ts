import { StyleSheet, Platform } from 'react-native';

export const Colors = {
  // Brand Colors (from specs)
  primary: '#174D37',       // Primary green
  secondary: '#23945D',     // Secondary green
  background: '#FAFBF8',    // Calm warm-neutral canvas
  orange: '#E8A044',        // Orange accent

  // Additional Brand Palette
  primaryDark: '#0F3424',
  primaryLight: '#2D6B51',
  secondaryLight: '#38A76F',
  secondarySoft: '#EEF6F1',
  orangeSoft: '#FCF5EB',
  orangeDark: '#B87420',

  // Surfaces & Neutral
  white: '#FFFFFF',
  card: '#FFFFFF',
  surfaceLight: '#F2F5F0',
  border: '#E3E8E1',
  borderFocus: '#174D37',
  
  // Text Colors
  text: '#13241B',
  textDark: '#13241B',
  textSecondary: '#788278',
  textMuted: '#88988F',
  textLight: '#FFFFFF',

  // Status & Feedback
  success: '#1D8348',
  successBg: '#E8F8F0',
  error: '#C62828',
  errorBg: '#FDECEC',
  warning: '#E8A044',
  warningBg: '#FFF8EC',
  info: '#1565C0',
  infoBg: '#EBF3FB',

  // Role Badges
  farmer: '#23945D',
  farmerBg: '#EAF6F0',
  buyer: '#E8A044',
  buyerBg: '#FDF4E7',
  admin: '#1E293B',
  adminBg: '#F1F5F9',
  adminGold: '#D97706',

  // Compatibility themes for template components
  light: {
    text: '#13241B',
    background: '#F6F8F3',
    backgroundElement: '#EAF6F0',
    backgroundSelected: '#C2E5D4',
    textSecondary: '#5A6C63',
    tint: '#174D37',
    icon: '#5A6C63',
    tabIconDefault: '#88988F',
    tabIconSelected: '#174D37',
  },
  dark: {
    text: '#FFFFFF',
    background: '#0F3424',
    backgroundElement: '#174D37',
    backgroundSelected: '#23945D',
    textSecondary: '#C2E5D4',
    tint: '#E8A044',
    icon: '#C2E5D4',
    tabIconDefault: '#5A6C63',
    tabIconSelected: '#E8A044',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'sans-serif',
    serif: 'serif',
    rounded: 'sans-serif',
    mono: 'monospace',
  },
});

export const Shadows = StyleSheet.create({
  small: {
    ...Platform.select({
      ios: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.04,
        shadowRadius: 3,
      },
      android: {
        elevation: 1,
      },
      web: {
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
      } as any,
    }),
  },
  card: {
    ...Platform.select({
      ios: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
      },
      android: {
        elevation: 1,
      },
      web: {
        boxShadow: '0 1px 4px rgba(0, 0, 0, 0.05)',
      } as any,
    }),
  },
  floating: {
    ...Platform.select({
      ios: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
      },
      android: {
        elevation: 5,
      },
      web: {
        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.08)',
      } as any,
    }),
  },
});

export const Spacing = {
  // Numeric aliases
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,

  // Named aliases
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 48,
} as const;

export const FontSize = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 30,
} as const;

export const BorderRadius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 9999,
  full: 9999,
};

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
