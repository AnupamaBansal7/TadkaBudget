import React from 'react';
import { Pressable, Text, View, ViewProps } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { Shadows } from '@/constants/theme';

export type BentoTone = 'default' | 'sage' | 'turmeric' | 'terracotta' | 'cream';

const TONE_CLASSES: Record<BentoTone, string> = {
  default: 'bg-surface border-cream-border',
  sage: 'bg-sage-50 border-sage-200',
  turmeric: 'bg-turmeric-50 border-turmeric-200',
  terracotta: 'bg-terracotta-50 border-terracotta-200',
  cream: 'bg-cream-soft border-cream-border',
};

export interface BentoCardProps extends ViewProps {
  title?: string;
  subtitle?: string;
  tone?: BentoTone;
  rightSlot?: React.ReactNode;
  onPress?: () => void;
  elevated?: boolean;
  className?: string;
  children?: React.ReactNode;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/**
 * Reusable pastel Bento Card with rounded-3xl corners and warm subtle shadows.
 */
export function BentoCard({
  title,
  subtitle,
  tone = 'default',
  rightSlot,
  onPress,
  elevated = false,
  className = '',
  style,
  children,
  ...rest
}: BentoCardProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  const cardClasses = `rounded-3xl border p-5 ${TONE_CLASSES[tone]} ${className}`;
  const shadowStyle = elevated ? Shadows.elevated : Shadows.card;

  const content = (
    <>
      {(title || subtitle || rightSlot) && (
        <View className="mb-3 flex-row items-start justify-between gap-3">
          <View className="flex-1">
            {title && (
              <Text className="text-lg font-bold tracking-tight text-ink">{title}</Text>
            )}
            {subtitle && (
              <Text className="mt-0.5 text-xs font-medium text-ink-muted">{subtitle}</Text>
            )}
          </View>
          {rightSlot && <View>{rightSlot}</View>}
        </View>
      )}
      {children}
    </>
  );

  if (onPress) {
    return (
      <AnimatedPressable
        accessibilityRole="button"
        onPress={onPress}
        onPressIn={() => {
          scale.set(withSpring(0.98, { damping: 16, stiffness: 320 }));
        }}
        onPressOut={() => {
          scale.set(withSpring(1, { damping: 16, stiffness: 320 }));
        }}
        className={cardClasses}
        style={[shadowStyle, animatedStyle, style]}
        {...rest}>
        {content}
      </AnimatedPressable>
    );
  }

  return (
    <View className={cardClasses} style={[shadowStyle, style]} {...rest}>
      {content}
    </View>
  );
}
