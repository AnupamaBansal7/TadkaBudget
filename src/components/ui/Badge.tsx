import React from 'react';
import { Text, View } from 'react-native';

export type BadgeTone = 'sage' | 'turmeric' | 'terracotta' | 'neutral';

const BADGE_STYLES: Record<BadgeTone, { container: string; text: string }> = {
  sage: { container: 'bg-sage-100 border-sage-200', text: 'text-sage-600' },
  turmeric: { container: 'bg-turmeric-100 border-turmeric-200', text: 'text-ink' },
  terracotta: { container: 'bg-terracotta-100 border-terracotta-200', text: 'text-terracotta-600' },
  neutral: { container: 'bg-cream-soft border-cream-border', text: 'text-ink-muted' },
};

export interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  icon?: React.ReactNode;
  className?: string;
}

/**
 * Compact pastel badge for meal tags, prices, and appliance indicators.
 */
export function Badge({ label, tone = 'neutral', icon, className = '' }: BadgeProps) {
  const style = BADGE_STYLES[tone];

  return (
    <View
      className={`flex-row items-center gap-1 self-start rounded-full border px-2.5 py-1 ${style.container} ${className}`}>
      {icon}
      <Text className={`text-xs font-bold ${style.text}`}>{label}</Text>
    </View>
  );
}
