import * as Haptics from 'expo-haptics';
import React from 'react';
import { ActivityIndicator, Platform, Pressable, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { Palette, Shadows } from '@/constants/theme';

export type ButtonVariant = 'primary' | 'secondary' | 'accent' | 'outline' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

const VARIANT_CLASSES: Record<ButtonVariant, { container: string; text: string }> = {
  primary: {
    container: 'bg-sage-500 border-sage-600',
    text: 'text-white',
  },
  secondary: {
    container: 'bg-turmeric-500 border-turmeric-600',
    text: 'text-ink',
  },
  accent: {
    container: 'bg-terracotta-500 border-terracotta-600',
    text: 'text-white',
  },
  outline: {
    container: 'bg-surface border-cream-border',
    text: 'text-ink',
  },
  ghost: {
    container: 'bg-transparent border-transparent',
    text: 'text-ink-muted',
  },
};

const SIZE_CLASSES: Record<ButtonSize, { container: string; text: string }> = {
  sm: { container: 'px-4 py-2.5 rounded-2xl', text: 'text-sm' },
  md: { container: 'px-5 py-3.5 rounded-2xl', text: 'text-base' },
  lg: { container: 'px-6 py-4 rounded-3xl', text: 'text-base' },
};

export interface CuteButtonProps {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  className?: string;
  accessibilityLabel?: string;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/**
 * Tactile spring-animated button with gentle haptic feedback.
 */
export function CuteButton({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  leftIcon,
  rightIcon,
  loading = false,
  disabled = false,
  fullWidth = false,
  className = '',
  accessibilityLabel,
}: CuteButtonProps) {
  const scale = useSharedValue(1);
  const isDisabled = disabled || loading;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  const variantStyle = VARIANT_CLASSES[variant];
  const sizeStyle = SIZE_CLASSES[size];

  const handlePress = () => {
    if (isDisabled) return;
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onPress?.();
  };

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={handlePress}
      onPressIn={() => {
        if (!isDisabled) {
          scale.set(withSpring(0.96, { damping: 14, stiffness: 360 }));
        }
      }}
      onPressOut={() => {
        scale.set(withSpring(1, { damping: 14, stiffness: 360 }));
      }}
      style={[
        variant !== 'ghost' ? Shadows.chip : undefined,
        animatedStyle,
        isDisabled ? { opacity: 0.55 } : undefined,
      ]}
      className={`flex-row items-center justify-center gap-2 border ${variantStyle.container} ${sizeStyle.container} ${fullWidth ? 'w-full' : ''} ${className}`}>
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'secondary' || variant === 'outline' ? Palette.text : Palette.white}
        />
      ) : (
        <>
          {leftIcon && <View>{leftIcon}</View>}
          <Text className={`font-bold tracking-tight ${variantStyle.text} ${sizeStyle.text}`}>
            {label}
          </Text>
          {rightIcon && <View>{rightIcon}</View>}
        </>
      )}
    </AnimatedPressable>
  );
}
