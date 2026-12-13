import '@/global.css';

import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { ErrorBoundary } from '@/components/ui';
import { Palette } from '@/constants/theme';
import { useOnboardingStore } from '@/store/useOnboardingStore';
import { useSubscriptionStore } from '@/store/useSubscriptionStore';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const router = useRouter();
  const segments = useSegments();
  const hasHydrated = useOnboardingStore((s) => s.hasHydrated);
  const hasCompletedOnboarding = useOnboardingStore((s) => s.hasCompletedOnboarding);
  const checkEntitlement = useSubscriptionStore((s) => s.checkEntitlement);

  useEffect(() => {
    if (!hasHydrated) return;
    void SplashScreen.hideAsync();
    void checkEntitlement();

    const inOnboarding = segments[0] === 'onboarding';
    if (!hasCompletedOnboarding && !inOnboarding) {
      router.replace('/onboarding');
    } else if (hasCompletedOnboarding && inOnboarding) {
      router.replace('/(tabs)');
    }
  }, [hasHydrated, hasCompletedOnboarding, segments, router, checkEntitlement]);

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: Palette.background }}>
      <StatusBar style="dark" />
      <ErrorBoundary onReset={() => router.replace('/')}>
        {!hasHydrated ? (
          <View className="flex-1 items-center justify-center bg-cream">
            <ActivityIndicator size="large" color={Palette.primary} />
          </View>
        ) : (
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: Palette.background },
            }}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="onboarding" options={{ headerShown: false }} />
            <Stack.Screen
              name="recipe/[id]"
              options={{ presentation: 'modal', headerShown: false }}
            />
            <Stack.Screen
              name="paywall"
              options={{ presentation: 'modal', headerShown: false }}
            />
            <Stack.Screen name="legal/privacy" options={{ headerShown: false }} />
            <Stack.Screen name="legal/terms" options={{ headerShown: false }} />
          </Stack>
        )}
      </ErrorBoundary>
    </GestureHandlerRootView>
  );
}
