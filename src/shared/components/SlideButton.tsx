/**
 * Botão deslizante moderno (inspirado no design de apps de entrega)
 */

import React, { useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  PanResponder,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const { width } = Dimensions.get('window');
const BUTTON_WIDTH = width - 32;
const SLIDE_THRESHOLD = BUTTON_WIDTH * 0.7;
const SLIDER_SIZE = 56;

interface SlideButtonProps {
  text: string;
  onSlideComplete: () => void;
  icon?: string;
  backgroundColor?: string;
  disabled?: boolean;
}

const SlideButton: React.FC<SlideButtonProps> = ({
  text,
  onSlideComplete,
  icon = 'check',
  backgroundColor = '#F97316',
  disabled = false,
}) => {
  const translateX = useRef(new Animated.Value(0)).current;
  const [isCompleted, setIsCompleted] = React.useState(false);
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !disabled && !isCompleted,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return !disabled && !isCompleted && Math.abs(gestureState.dx) > 5;
      },
      onPanResponderGrant: () => {
        translateX.setOffset((translateX as any).__getValue());
        translateX.setValue(0);
      },
      onPanResponderMove: (_, gestureState) => {
        const newX = Math.max(0, Math.min(gestureState.dx, BUTTON_WIDTH - SLIDER_SIZE - 16));
        translateX.setValue(newX);
      },
      onPanResponderRelease: (_, gestureState) => {
        translateX.flattenOffset();
        const currentX = gestureState.dx;
        
        if (currentX > SLIDE_THRESHOLD && !isCompleted) {
          Animated.spring(translateX, {
            toValue: BUTTON_WIDTH - SLIDER_SIZE - 16,
            useNativeDriver: true,
            tension: 50,
            friction: 7,
          }).start(() => {
            setIsCompleted(true);
            onSlideComplete();
            // Reset after 1.5 seconds
            setTimeout(() => {
              setIsCompleted(false);
              Animated.spring(translateX, {
                toValue: 0,
                useNativeDriver: true,
                tension: 50,
                friction: 7,
              }).start();
            }, 1500);
          });
        } else {
          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: true,
            tension: 50,
            friction: 7,
          }).start();
        }
      },
    }),
  ).current;

  const opacity = translateX.interpolate({
    inputRange: [0, SLIDE_THRESHOLD, BUTTON_WIDTH - SLIDER_SIZE - 16],
    outputRange: [1, 0.7, 0.5],
    extrapolate: 'clamp',
  });

  return (
    <View style={styles.container}>
      <View style={[styles.buttonContainer, { backgroundColor: disabled ? '#D1D5DB' : '#E5E7EB' }]}>
        <Animated.View
          style={[
            styles.slideButton,
            {
              backgroundColor: disabled ? '#9CA3AF' : backgroundColor,
              transform: [{ translateX }],
            },
          ]}
          {...panResponder.panHandlers}
        >
          <Icon name={isCompleted ? 'check' : icon} size={24} color="#FFFFFF" />
        </Animated.View>
        <Animated.View style={[styles.textContainer, { opacity }]}>
          <Text style={[styles.buttonText, disabled && styles.buttonTextDisabled]}>
            {text}
          </Text>
          <Icon
            name="chevron-right"
            size={20}
            color={disabled ? '#9CA3AF' : '#6B7280'}
            style={styles.chevron}
          />
        </Animated.View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  buttonContainer: {
    height: 64,
    borderRadius: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    overflow: 'hidden',
  },
  slideButton: {
    width: SLIDER_SIZE,
    height: SLIDER_SIZE,
    borderRadius: SLIDER_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 10,
  },
  textContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 72,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginRight: 8,
  },
  buttonTextDisabled: {
    color: '#9CA3AF',
  },
  chevron: {
    marginLeft: 4,
  },
});

export default SlideButton;
