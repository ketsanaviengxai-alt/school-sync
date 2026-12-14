import React from 'react';
import {
  ActivityIndicator,
  StyleProp,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { LogOut } from 'lucide-react-native';
import { Colors, Fonts, Radius, Shadows, Spacing, Typography } from '../../theme/theme';

// --- Card ---
interface CardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  noPadding?: boolean;
}

export const Card: React.FC<CardProps> = ({ children, style, noPadding }) => (
  <View style={[styles.card, noPadding && { padding: 0 }, style]}>{children}</View>
);

// --- Badge ---
type BadgeVariant = 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  style?: StyleProp<ViewStyle>;
}

const BADGE_PALETTE: Record<BadgeVariant, { bg: string; text: string; border: string }> = {
  primary: { bg: Colors.primarySoft, text: Colors.primary, border: Colors.roles.student.border },
  secondary: { bg: Colors.secondarySoft, text: Colors.secondary, border: Colors.roles.teacher.border },
  success: { bg: Colors.successBg, text: Colors.success, border: Colors.successBorder },
  warning: { bg: Colors.warningBg, text: Colors.warning, border: Colors.warningBorder },
  danger: { bg: Colors.dangerBg, text: Colors.danger, border: Colors.dangerBorder },
  info: { bg: Colors.infoBg, text: Colors.info, border: Colors.infoBorder },
  neutral: { bg: Colors.surfaceSubtle, text: Colors.textSecondary, border: Colors.border },
};

export const Badge: React.FC<BadgeProps> = ({ label, variant = 'neutral', style }) => {
  const palette = BADGE_PALETTE[variant];
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: palette.bg, borderColor: palette.border },
        style,
      ]}
    >
      <Text style={[styles.badgeText, { color: palette.text }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
};

// --- Button ---
interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
  color?: string;
  icon?: React.ReactNode;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  color,
  icon,
  loading,
  disabled,
  style,
}) => {
  const bgColor =
    variant === 'primary'
      ? color ?? Colors.primary
      : variant === 'secondary'
      ? Colors.secondary
      : variant === 'danger'
      ? Colors.danger
      : variant === 'outline'
      ? Colors.surface
      : 'transparent';

  const textColor =
    variant === 'outline'
      ? color ?? Colors.primary
      : variant === 'ghost'
      ? Colors.textSecondary
      : Colors.textInverse;

  return (
    <TouchableOpacity
      activeOpacity={0.82}
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        styles.button,
        { backgroundColor: bgColor },
        variant === 'outline' && {
          borderWidth: 1,
          borderColor: color ?? Colors.primary,
        },
        (disabled || loading) && { opacity: 0.55 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={textColor} />
      ) : (
        <View style={styles.buttonContent}>
          {icon}
          <Text style={[styles.buttonText, { color: textColor }]}>{title}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

// --- ScreenHeader ---
interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  accentColor?: string;
  onLogout?: () => void;
  rightElement?: React.ReactNode;
}

export const ScreenHeader: React.FC<ScreenHeaderProps> = ({
  title,
  subtitle,
  accentColor = Colors.primary,
  onLogout,
  rightElement,
}) => (
  <View style={styles.header}>
    <View style={styles.headerTextWrap}>
      <View style={styles.headerTitleRow}>
        <View style={[styles.headerAccentBar, { backgroundColor: accentColor }]} />
        <Text style={Typography.h2} numberOfLines={1}>
          {title}
        </Text>
      </View>
      {subtitle ? (
        <Text style={styles.headerSubtitle} numberOfLines={1}>
          {subtitle}
        </Text>
      ) : null}
    </View>
    <View style={styles.headerRight}>
      {rightElement}
      {onLogout ? (
        <TouchableOpacity
          onPress={onLogout}
          style={styles.logoutBtn}
          accessibilityLabel="ອອກຈາກລະບົບ"
          activeOpacity={0.75}
        >
          <LogOut size={17} color={Colors.danger} strokeWidth={2} />
        </TouchableOpacity>
      ) : null}
    </View>
  </View>
);

// --- EmptyState ---
interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ title, description, icon }) => (
  <View style={styles.emptyWrap}>
    {icon ? <View style={styles.emptyIconCircle}>{icon}</View> : null}
    <Text style={[Typography.subtitle, { textAlign: 'center' }]}>{title}</Text>
    {description ? (
      <Text style={[Typography.bodyMuted, { textAlign: 'center', marginTop: 6, maxWidth: 280 }]}>
        {description}
      </Text>
    ) : null}
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.card,
  },
  badge: {
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: 3,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  badgeText: {
    fontFamily: Fonts.semiBold,
    fontSize: 11,
    lineHeight: 16,
    fontVariant: ['tabular-nums'],
  },
  button: {
    minHeight: 48,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  buttonText: {
    fontFamily: Fonts.semiBold,
    fontSize: 15,
    lineHeight: 22,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md + 2,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTextWrap: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  headerAccentBar: {
    width: 4,
    height: 18,
    borderRadius: Radius.full,
  },
  headerSubtitle: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    lineHeight: 19,
    color: Colors.textSecondary,
    marginTop: 2,
    marginLeft: 12,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  logoutBtn: {
    width: 38,
    height: 38,
    borderRadius: Radius.sm,
    backgroundColor: Colors.dangerBg,
    borderWidth: 1,
    borderColor: Colors.dangerBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxl,
    paddingHorizontal: Spacing.lg,
  },
  emptyIconCircle: {
    width: 56,
    height: 56,
    borderRadius: Radius.full,
    backgroundColor: Colors.surfaceSubtle,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
});
