/**
 * Card com efeito glassmorphism (vidro fosco) - simulado sem BlurView
 */

import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';

interface GlassCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  borderRadius?: number;
  opacity?: number;
}

const GlassCard: React.FC<GlassCardProps> = ({
  children,
  style,
  borderRadius = 24,
  opacity = 0.95,
}) => {
  return (
    <View
      style={[
        styles.container,
        {
          borderRadius,
          backgroundColor: '#FFFFFF',
        },
        style,
      ]}
    >
      <View style={styles.content}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  content: {
    padding: 20,
  },
});

export default GlassCard;

