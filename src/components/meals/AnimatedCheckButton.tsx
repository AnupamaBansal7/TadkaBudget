import * as Haptics from 'expo-haptics';
import { Check } from 'lucide-react-native';
import React from 'react';
import { Platform, Pressable } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';

import { Palette } from '@/constants/theme';

export interface AnimatedCheckButtonProps {
  checked: boolean;
  onToggle: () => void;
  accessibilityLabel: string;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/**
 * Tactile spring-animated meal/grocery checkbox.
 */
export function AnimatedCheckButton({
  checked,
  onToggle,
  accessibilityLabel,
}: AnimatedCheckButtonProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  const handlePress = () => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    scale.set(
      withSequence(
        withSpring(0.84, { damping: 12, stiffness: 400 }),
        withSpring(1.08, { damping: 12, stiffness: 360 }),
        withSpring(1, { damping: 14, stiffness: 320 }),
      ),
    );
    onToggle();
  };

  return (
    <AnimatedPressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={accessibilityLabel}
      onPress={handlePress}
      style={animatedStyle}
      className={`h-8 w-8 items-center justify-center rounded-xl border-2 ${
        checked
          ? 'border-sage-600 bg-sage-500'
          : 'border-cream-border bg-cream-soft'
      }`}>
      {checked && <Check size={16} color={Palette.white} strokeWidth={3} />}
    </AnimatedPressable>
  );
}
