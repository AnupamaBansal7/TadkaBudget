import { Platform, ViewStyle } from 'react-native';

import { Palette, Radii, Spacing } from './tokens';

export { Palette, Radii, Spacing };

/**
 * Warm, soft shadows that avoid harsh gray drop-shadows on cream backgrounds.
 */
export const Shadows: Record<'card' | 'elevated' | 'chip', ViewStyle> = {
  card: Platform.select({
    ios: {
      shadowColor: '#5C4033',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.06,
      shadowRadius: 16,
    },
    android: {
      elevation: 2,
      shadowColor: '#5C4033',
    },
    default: {
      boxShadow: '0px 6px 18px rgba(92, 64, 51, 0.06)',
    },
  }) as ViewStyle,
  elevated: Platform.select({
    ios: {
      shadowColor: '#5C4033',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.1,
      shadowRadius: 24,
    },
    android: {
      elevation: 5,
      shadowColor: '#5C4033',
    },
    default: {
      boxShadow: '0px 10px 26px rgba(92, 64, 51, 0.1)',
    },
  }) as ViewStyle,
  chip: Platform.select({
    ios: {
      shadowColor: '#5C4033',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 6,
    },
    android: {
      elevation: 1,
      shadowColor: '#5C4033',
    },
    default: {
      boxShadow: '0px 2px 8px rgba(92, 64, 51, 0.05)',
    },
  }) as ViewStyle,
};

export const BottomTabInset = Platform.select({ ios: 24, android: 16, default: 16 });
