import React from 'react';
import { Text, View } from 'react-native';

export interface ProgressPillProps {
  progress: number; // 0 to 1
  tone?: 'sage' | 'turmeric' | 'terracotta';
  labelLeft?: string;
  labelRight?: string;
  height?: 'sm' | 'md';
  className?: string;
}

const FILL_CLASSES = {
  sage: 'bg-sage-500',
  turmeric: 'bg-turmeric-500',
  terracotta: 'bg-terracotta-500',
} as const;

const TRACK_CLASSES = {
  sage: 'bg-sage-100',
  turmeric: 'bg-turmeric-100',
  terracotta: 'bg-terracotta-100',
} as const;

/**
 * Rounded pastel progress bar for budgets, macros, and onboarding progress.
 */
export function ProgressPill({
  progress,
  tone = 'sage',
  labelLeft,
  labelRight,
  height = 'md',
  className = '',
}: ProgressPillProps) {
  const clamped = Math.max(0, Math.min(1, progress));
  const widthPct = `${Math.round(clamped * 100)}%` as const;

  return (
    <View className={`w-full ${className}`}>
      {(labelLeft || labelRight) && (
        <View className="mb-1.5 flex-row items-center justify-between">
          <Text className="text-xs font-semibold text-ink-muted">{labelLeft}</Text>
          <Text className="text-xs font-bold text-ink">{labelRight}</Text>
        </View>
      )}
      <View
        className={`w-full overflow-hidden rounded-full ${TRACK_CLASSES[tone]} ${
          height === 'sm' ? 'h-2' : 'h-3'
        }`}>
        <View
          className={`h-full rounded-full ${FILL_CLASSES[tone]}`}
          style={{ width: widthPct }}
        />
      </View>
    </View>
  );
}
