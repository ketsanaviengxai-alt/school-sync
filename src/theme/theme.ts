import { Platform } from 'react-native';

/**
 * Minimalist Educational Design System for SchoolSync
 * ໂຮງຮຽນມັດທະຍົມສຶກສາສົມບູນຕານມີໄຊ (Tanmixay Secondary School)
 *
 * Calibrated for calm readability, Lao script vertical metrics (Noto Sans Lao),
 * generous whitespace, and clear visual hierarchy on iOS, Android, and Web.
 */

export const Colors = {
  // Academic Primary (Calm Deep School Blue)
  primary: '#1E4E79',
  primaryDark: '#163A5C',
  primaryLight: '#D8E8F6',
  primarySoft: '#F0F6FC',

  // Secondary / Teacher Accent (Calm Academic Teal)
  secondary: '#0F766E',
  secondaryDark: '#115E59',
  secondaryLight: '#CCFBF1',
  secondarySoft: '#F0FDFA',

  // Role Accents (Cohesive, calm, trustworthy palette)
  roles: {
    student: {
      primary: '#1E4E79',
      soft: '#F0F6FC',
      border: '#C6DCF0',
    },
    teacher: {
      primary: '#0F766E',
      soft: '#F0FDFA',
      border: '#B8EAE4',
    },
    admin: {
      primary: '#3730A3',
      soft: '#EEF2FF',
      border: '#C7D2FE',
    },
  },

  // Clean Light Surfaces & Subtle Borders
  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceSubtle: '#F1F5F9',
  border: '#E2E8F0',
  borderLight: '#EDF2F7',

  // High-Contrast Slate Typography
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#64748B',
  textInverse: '#FFFFFF',

  // Muted Semantic Status Colors
  success: '#15803D',
  successBg: '#ECFDF5',
  successBorder: '#BBF7D0',

  warning: '#B45309',
  warningBg: '#FFFBEB',
  warningBorder: '#FDE68A',

  danger: '#B91C1C',
  dangerBg: '#FEF2F2',
  dangerBorder: '#FECACA',

  info: '#0369A1',
  infoBg: '#F0F9FF',
  infoBorder: '#BAE6FD',
} as const;

export const Fonts = {
  regular: 'NotoSansLao_400Regular',
  medium: 'NotoSansLao_500Medium',
  semiBold: 'NotoSansLao_600SemiBold',
  bold: 'NotoSansLao_700Bold',
} as const;

/**
 * Lao script includes tall ascenders (ໄ, ໃ, ໂ) and stacked tone marks (້, ່, ໊).
 * Line heights are tuned to ~1.5x–1.55x font size to prevent vertical clipping.
 */
export const Typography = {
  h1: {
    fontFamily: Fonts.bold,
    fontSize: 24,
    lineHeight: 36,
    color: Colors.textPrimary,
  },
  h2: {
    fontFamily: Fonts.bold,
    fontSize: 19,
    lineHeight: 29,
    color: Colors.textPrimary,
  },
  h3: {
    fontFamily: Fonts.semiBold,
    fontSize: 16,
    lineHeight: 25,
    color: Colors.textPrimary,
  },
  subtitle: {
    fontFamily: Fonts.medium,
    fontSize: 15,
    lineHeight: 24,
    color: Colors.textPrimary,
  },
  body: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    lineHeight: 22,
    color: Colors.textPrimary,
  },
  bodyLarge: {
    fontFamily: Fonts.regular,
    fontSize: 15,
    lineHeight: 24,
    color: Colors.textPrimary,
  },
  bodyMuted: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    lineHeight: 20,
    color: Colors.textSecondary,
  },
  caption: {
    fontFamily: Fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textMuted,
  },
  badge: {
    fontFamily: Fonts.semiBold,
    fontSize: 11,
    lineHeight: 16,
  },
  numeric: {
    fontFamily: Fonts.bold,
    fontVariant: ['tabular-nums' as const],
  },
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

/**
 * Rounded corners: 12–16px for cards, 10–12px for inputs and buttons.
 */
export const Radius = {
  sm: 10,
  md: 12,
  lg: 16,
  xl: 18,
  full: 9999,
} as const;

export const Shadows = {
  card: Platform.select({
    ios: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.04,
      shadowRadius: 6,
    },
    android: {
      elevation: 1,
    },
    default: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.04,
      shadowRadius: 6,
    },
  }),
  floating: Platform.select({
    ios: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.07,
      shadowRadius: 12,
    },
    android: {
      elevation: 3,
    },
    default: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.07,
      shadowRadius: 12,
    },
  }),
} as const;

export const Layout = {
  maxContentWidth: 680,
} as const;

export const Theme = {
  colors: Colors,
  fonts: Fonts,
  typography: Typography,
  spacing: Spacing,
  radius: Radius,
  shadows: Shadows,
  layout: Layout,
} as const;
