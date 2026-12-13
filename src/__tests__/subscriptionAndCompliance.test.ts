import AsyncStorage from '@react-native-async-storage/async-storage';

import { useMealPlanStore } from '@/store/useMealPlanStore';
import { useOnboardingStore } from '@/store/useOnboardingStore';
import { useStreakStore } from '@/store/useStreakStore';
import { useSubscriptionStore } from '@/store/useSubscriptionStore';
import { wipeAllUserData } from '@/utils/accountDeletion';

const mockStorage = new Map<string, string>();

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(async (key: string) => mockStorage.get(key) ?? null),
    setItem: jest.fn(async (key: string, value: string) => {
      mockStorage.set(key, value);
    }),
    removeItem: jest.fn(async (key: string) => {
      mockStorage.delete(key);
    }),
    clear: jest.fn(async () => {
      mockStorage.clear();
    }),
  },
}));

jest.mock('react-native', () => ({
  Platform: { OS: 'android' },
}));

jest.mock('expo-constants', () => ({
  __esModule: true,
  default: { appOwnership: 'expo' },
}));

describe('useSubscriptionStore & Play Store data deletion', () => {
  beforeEach(() => {
    mockStorage.clear();
    (AsyncStorage.clear as jest.Mock).mockClear();
    useSubscriptionStore.getState().resetSubscription();
    useOnboardingStore.getState().resetAll();
    useMealPlanStore.getState().clearPlan();
    useStreakStore.getState().resetStreaks();
  });

  it('starts on Free Plan in mock fallback mode and completes mock purchase & restore', async () => {
    await useSubscriptionStore.getState().checkEntitlement();
    expect(useSubscriptionStore.getState().isPro).toBe(false);
    expect(useSubscriptionStore.getState().subscriptionMode).toBe('mock');

    const purchased = await useSubscriptionStore.getState().purchaseMonthly();
    expect(purchased).toBe(true);
    expect(useSubscriptionStore.getState().isPro).toBe(true);
    expect(useSubscriptionStore.getState().activePlanLabel).toContain('₹99/mo');

    const restored = await useSubscriptionStore.getState().restorePurchases();
    expect(restored).toBe(true);
    expect(useSubscriptionStore.getState().isPro).toBe(true);
  });

  it('supports dev mock Pro toggle cleanly', () => {
    useSubscriptionStore.getState().toggleMockPro();
    expect(useSubscriptionStore.getState().isPro).toBe(true);

    useSubscriptionStore.getState().toggleMockPro();
    expect(useSubscriptionStore.getState().isPro).toBe(false);
    expect(useSubscriptionStore.getState().activePlanLabel).toBe('Free Plan');
  });

  it('wipes all user stores and AsyncStorage on account deletion', async () => {
    useOnboardingStore.getState().setBudgetInr(2500);
    useOnboardingStore.getState().completeOnboarding();
    await useMealPlanStore.getState().generatePlan();
    useStreakStore.getState().toggleMealComplete('2026-12-13', 'breakfast');
    useStreakStore.getState().toggleMealComplete('2026-12-13', 'lunch');
    useStreakStore.getState().toggleMealComplete('2026-12-13', 'dinner');
    await useSubscriptionStore.getState().purchaseMonthly();

    expect(useOnboardingStore.getState().hasCompletedOnboarding).toBe(true);
    expect(useMealPlanStore.getState().activePlan).not.toBeNull();
    expect(useStreakStore.getState().currentStreak).toBe(1);
    expect(useSubscriptionStore.getState().isPro).toBe(true);

    await wipeAllUserData();

    expect(AsyncStorage.clear).toHaveBeenCalledTimes(1);
    expect(useOnboardingStore.getState().hasCompletedOnboarding).toBe(false);
    expect(useOnboardingStore.getState().budgetInr).toBe(1500);
    expect(useMealPlanStore.getState().activePlan).toBeNull();
    expect(useMealPlanStore.getState().groceryList).toBeNull();
    expect(useStreakStore.getState().currentStreak).toBe(0);
    expect(useStreakStore.getState().completedMealsByDate).toEqual({});
    expect(useSubscriptionStore.getState().isPro).toBe(false);
  });
});
