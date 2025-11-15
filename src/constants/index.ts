/**
 * Constantes do aplicativo
 */

// Cores - Design System do Layout
export const COLORS = {
  primary: '#F97316',
  primaryDark: '#EA580C',
  success: '#16A34A', // Atualizado para corresponder ao layout
  successLight: '#F0FDF4',
  error: '#DC2626', // Atualizado para corresponder ao layout
  errorLight: '#FEF2F2',
  warning: '#F59E0B',
  warningText: '#B45309',
  warningBg: '#FEF9C3',
  info: '#3B82F6',
  neutral: '#6B7280',
  white: '#FFFFFF',
  black: '#111827',
  // Cores do layout
  background: '#F7F8FA',
  surface: '#FFFFFF',
  border: '#EFF0F2',
  textPrimary: '#1F2937',
  textSecondary: '#4B5563',
  textTertiary: '#9CA3AF',
  gray: {
    50: '#F9FAFB',
    100: '#F3F4F6',
    200: '#E5E7EB',
    300: '#D1D5DB',
    400: '#9CA3AF',
    500: '#6B7280',
    600: '#4B5563',
    700: '#374151',
    800: '#1F2937',
    900: '#111827',
  },
} as const;

// Espaçamento
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

// Border Radius
export const BORDER_RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 9999,
} as const;

// Font Sizes
export const FONT_SIZES = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 28,
  display: 32,
} as const;

// Font Weights
export const FONT_WEIGHTS = {
  normal: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
  extrabold: '800',
} as const;

// Shadows
export const SHADOWS = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 12,
  },
} as const;

// Função helper para sombras coloridas
export const getColoredShadow = (color: string) => ({
  shadowColor: color,
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.3,
  shadowRadius: 12,
  elevation: 8,
});

// Status de Entrega
export const ENTREGA_STATUS = {
  PENDENTE: 'pendente',
  CONFIRMADO: 'confirmado',
  PREPARANDO: 'preparando',
  PRONTO: 'pronto',
  SAIU_ENTREGA: 'saiu_entrega',
  ENTREGUE: 'entregue',
  CANCELADO: 'cancelado',
} as const;

// Status de Escala
export const ESCALA_STATUS = {
  ABERTA: 'aberta',
  FECHADA: 'fechada',
  CANCELADA: 'cancelada',
  EM_ANDAMENTO: 'em_andamento',
  CONCLUIDA: 'concluida',
} as const;

// Status de Jornada
export const JORNADA_STATUS = {
  ATIVA: 'ativa',
  FINALIZADA: 'finalizada',
  CANCELADA: 'cancelada',
} as const;

// Intervalos de GPS
export const GPS_INTERVALS = {
  FAST: 15, // 15 segundos
  NORMAL: 30, // 30 segundos
  SLOW: 60, // 1 minuto
  VERY_SLOW: 120, // 2 minutos
} as const;

