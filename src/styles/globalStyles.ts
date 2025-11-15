/**
 * Estilos globais e helpers para design consistente
 */

import { StyleSheet, TextStyle, ViewStyle } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS, SHADOWS } from '../constants';

// Header padrão para telas
export const headerStyle: ViewStyle = {
  backgroundColor: COLORS.primary,
  paddingTop: 50,
  paddingBottom: SPACING.xl,
  paddingHorizontal: SPACING.xl,
  flexDirection: 'row',
  alignItems: 'center',
  ...SHADOWS.md,
};

// Título de header
export const headerTitleStyle: TextStyle = {
  fontSize: FONT_SIZES.xxxl,
  fontWeight: FONT_WEIGHTS.extrabold,
  color: COLORS.white,
  letterSpacing: -0.5,
};

// Botão de voltar
export const backButtonStyle: ViewStyle = {
  marginRight: SPACING.lg,
  padding: SPACING.sm,
  borderRadius: BORDER_RADIUS.md,
  backgroundColor: 'rgba(255, 255, 255, 0.1)',
};

// Card padrão
export const cardStyle: ViewStyle = {
  backgroundColor: COLORS.white,
  borderRadius: BORDER_RADIUS.xl,
  padding: SPACING.xl,
  ...SHADOWS.md,
  borderWidth: 1,
  borderColor: COLORS.gray[200],
};

// Título de seção
export const sectionTitleStyle: TextStyle = {
  fontSize: FONT_SIZES.xl,
  fontWeight: FONT_WEIGHTS.extrabold,
  color: COLORS.gray[900],
  marginBottom: SPACING.lg,
  letterSpacing: -0.4,
};

// Texto de label
export const labelStyle: TextStyle = {
  fontSize: FONT_SIZES.sm,
  fontWeight: FONT_WEIGHTS.semibold,
  color: COLORS.gray[700],
  marginBottom: SPACING.sm,
};

// Texto de valor
export const valueStyle: TextStyle = {
  fontSize: FONT_SIZES.lg,
  fontWeight: FONT_WEIGHTS.bold,
  color: COLORS.gray[900],
};

// Badge de status
export const statusBadgeStyle = (color: string): ViewStyle => ({
  paddingHorizontal: SPACING.md,
  paddingVertical: SPACING.xs,
  borderRadius: BORDER_RADIUS.md,
  backgroundColor: `${color}20`,
  borderWidth: 1,
  borderColor: `${color}40`,
});

export const statusBadgeTextStyle = (color: string): TextStyle => ({
  fontSize: FONT_SIZES.xs,
  fontWeight: FONT_WEIGHTS.bold,
  color: color,
});

// Container padrão
export const containerStyle: ViewStyle = {
  flex: 1,
  backgroundColor: COLORS.gray[50],
};

// Scroll content padrão
export const scrollContentStyle: ViewStyle = {
  padding: SPACING.xl,
  paddingBottom: SPACING.xxxl * 2,
};

// Empty state
export const emptyStateStyle = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xxxl * 2,
  },
  icon: {
    marginBottom: SPACING.lg,
  },
  text: {
    fontSize: FONT_SIZES.md,
    color: COLORS.gray[500],
    fontWeight: FONT_WEIGHTS.medium,
    marginTop: SPACING.md,
  },
  subtitle: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.gray[400],
    marginTop: SPACING.xs,
  },
});

// Loading state
export const loadingStyle = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  text: {
    fontSize: FONT_SIZES.md,
    color: COLORS.gray[500],
    marginTop: SPACING.lg,
    fontWeight: FONT_WEIGHTS.medium,
  },
});

