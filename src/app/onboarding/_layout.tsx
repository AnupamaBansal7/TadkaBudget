import { Stack } from 'expo-router';
import React from 'react';

import { Palette } from '@/constants/theme';

export default function OnboardingLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Palette.background },
        animation: 'slide_from_right',
      }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="appliances" />
      <Stack.Screen name="pantry" />
      <Stack.Screen name="household" />
      <Stack.Screen name="summary" />
    </Stack>
  );
}
