import AsyncStorage from '@react-native-async-storage/async-storage';

import { useMealPlanStore } from '@/store/useMealPlanStore';
import { useOnboardingStore } from '@/store/useOnboardingStore';
import { useStreakStore } from '@/store/useStreakStore';
import { useSubscriptionStore } from '@/store/useSubscriptionStore';

/**
 * Permanently wipes all local user data across Zustand stores and AsyncStorage
 * for Google Play Store account & data deletion compliance.
 */
export async function wipeAllUserData(): Promise<void> {
  useOnboardingStore.getState().resetAll();
  useMealPlanStore.getState().clearPlan();
  useStreakStore.getState().resetStreaks();
  useSubscriptionStore.getState().resetSubscription();

  await AsyncStorage.clear();
}
