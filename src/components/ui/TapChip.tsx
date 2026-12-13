import * as Haptics from 'expo-haptics';
import { Check } from 'lucide-react-native';
import React from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { Palette, Shadows } from '@/constants/theme';

export interface TapChipProps {
  label: string;
  selected?: boolean;
  emoji?: string;
  useSoon?: boolean;
  onPress?: () => void;
  onLongPress?: () => void;
  tone?: 'sage' | 'turmeric' | 'terracotta';
  className?: string;
}

const SELECTED_CLASSES = {
  sage: 'bg-sage-100 border-sage-500',
  turmeric: 'bg-turmeric-100 border-turmeric-500',
  terracotta: 'bg-terracotta-100 border-terracotta-500',
} as const;

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/**
 * Categorized tap chip for pantry items, appliances, and dietary toggles.
 */
export function TapChip({
  label,
  selected = false,
  emoji,
  useSoon = false,
  onPress,
  onLongPress,
  tone = 'sage',
  className = '',
}: TapChipProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  const handlePress = () => {
    if (Platform.OS !== 'web') {
      void Haptics.selectionAsync();
    }
    onPress?.();
  };

  return (
    <AnimatedPressable
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked: selected }}
      onPress={handlePress}
      onLongPress={onLongPress}
      onPressIn={() => {
        scale.set(withSpring(0.95, { damping: 15, stiffness: 360 }));
      }}
      onPressOut={() => {
        scale.set(withSpring(1, { damping: 15, stiffness: 360 }));
      }}
      style={[Shadows.chip, animatedStyle]}
      className={`flex-row items-center gap-1.5 rounded-full border px-3.5 py-2 ${
        selected ? SELECTED_CLASSES[tone] : 'border-cream-border bg-surface'
      } ${className}`}>
      {emoji && <Text className="text-sm">{emoji}</Text>}
      <Text
        className={`text-sm font-semibold ${selected ? 'text-ink' : 'text-ink-muted'}`}>
        {label}
      </Text>
      {useSoon && (
        <View
          accessibilityLabel="Use soon"
          className="ml-0.5 rounded-full bg-terracotta-500 px-1.5 py-0.5">
          <Text className="text-[10px] font-bold text-white">SOON</Text>
        </View>
      )}
      {selected && !useSoon && (
        <View className="ml-0.5 h-4 w-4 items-center justify-center rounded-full bg-sage-500">
          <Check size={10} color={Palette.white} strokeWidth={3} />
        </View>
      )}
    </AnimatedPressable>
  );
}
