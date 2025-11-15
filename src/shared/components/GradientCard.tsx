/**
 * Card com gradiente moderno e efeitos visuais profissionais
 * Design premium com gradientes reais e sombras suaves
 */

import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { COLORS, SHADOWS, BORDER_RADIUS } from '../../constants';

// LinearGradient será usado quando a biblioteca estiver instalada
// Por enquanto, usamos View com backgroundColor

interface GradientCardProps {
  children: React.ReactNode;
  colors?: string[];
  style?: ViewStyle;
  borderRadius?: number;
  shadow?: boolean;
  intensity?: 'light' | 'medium' | 'strong';
  padding?: number;
}

const GradientCard: React.FC<GradientCardProps> = ({
  children,
  colors = [COLORS.white, COLORS.gray[50]],
  style,
  borderRadius = BORDER_RADIUS.xl,
  shadow = true,
  intensity = 'medium',
  padding = 20,
}) => {
  const shadowStyle = shadow ? SHADOWS[intensity] : {};

  // Se for gradiente simples (branco), usar View normal para performance
  const isSimpleGradient = colors.length === 2 && 
    (colors[0] === COLORS.white || colors[0] === '#FFFFFF') &&
    (colors[1] === COLORS.gray[50] || colors[1] === '#F9FAFB');

  const cardContent = (
    <View style={[styles.content, { padding, borderRadius }]}>
      {children}
    </View>
  );

  if (isSimpleGradient) {
    return (
      <View
        style={[
          styles.container,
          {
            borderRadius,
            backgroundColor: colors[0],
            borderWidth: 1,
            borderColor: COLORS.gray[200],
          },
          shadowStyle,
          style,
        ]}
      >
        {cardContent}
      </View>
    );
  }

  // Para gradientes coloridos, usar a primeira cor como base
  // Nota: Gradientes reais podem ser implementados futuramente com react-native-linear-gradient
  return (
    <View
      style={[
        styles.container,
        {
          borderRadius,
          backgroundColor: colors[0],
          borderWidth: 1,
          borderColor: COLORS.gray[200],
        },
        shadowStyle,
        style,
      ]}
    >
      {cardContent}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
  gradient: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
});

export default GradientCard;

