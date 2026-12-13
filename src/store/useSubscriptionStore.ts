import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import {
  fetchEntitlementStatus,
  purchaseMonthlySubscription,
  restoreUserPurchases,
  SubscriptionMode,
} from '@/services/subscriptionService';

export interface SubscriptionState {
  isPro: boolean;
  isLoading: boolean;
  activePlanLabel: string;
  subscriptionMode: SubscriptionMode;
  error: string | null;

  checkEntitlement: () => Promise<void>;
  purchaseMonthly: () => Promise<boolean>;
  restorePurchases: () => Promise<boolean>;
  toggleMockPro: () => void;
  resetSubscription: () => void;
}

const INITIAL_SUBSCRIPTION = {
  isPro: false,
  isLoading: false,
  activePlanLabel: 'Free Plan',
  subscriptionMode: 'mock' as SubscriptionMode,
  error: null as string | null,
};

export const useSubscriptionStore = create<SubscriptionState>()(
  persist(
    (set, get) => ({
      ...INITIAL_SUBSCRIPTION,

      checkEntitlement: async () => {
        set({ isLoading: true, error: null });
        try {
          const result = await fetchEntitlementStatus(get().isPro);
          set({
            isPro: result.isPro,
            activePlanLabel: result.planLabel,
            subscriptionMode: result.mode,
            isLoading: false,
          });
        } catch (err) {
          set({
            isLoading: false,
            error:
              err instanceof Error ? err.message : 'Unable to verify subscription status',
          });
        }
      },

      purchaseMonthly: async () => {
        set({ isLoading: true, error: null });
        try {
          const result = await purchaseMonthlySubscription();
          if (result.cancelled) {
            set({ isLoading: false });
            return false;
          }
          set({
            isPro: result.isPro,
            activePlanLabel: result.planLabel,
            subscriptionMode: result.mode,
            isLoading: false,
          });
          return result.isPro;
        } catch (err) {
          set({
            isLoading: false,
            error: err instanceof Error ? err.message : 'Purchase could not be completed',
          });
          return false;
        }
      },

      restorePurchases: async () => {
        set({ isLoading: true, error: null });
        try {
          const result = await restoreUserPurchases(get().isPro);
          set({
            isPro: result.isPro,
            activePlanLabel: result.planLabel,
            subscriptionMode: result.mode,
            isLoading: false,
          });
          return result.isPro;
        } catch (err) {
          set({
            isLoading: false,
            error: err instanceof Error ? err.message : 'Could not restore purchases',
          });
          return false;
        }
      },

      toggleMockPro: () =>
        set((state) => {
          const nextPro = !state.isPro;
          return {
            isPro: nextPro,
            activePlanLabel: nextPro ? 'TadkaBudget Pro (₹99/mo) (Mock)' : 'Free Plan',
            subscriptionMode: 'mock',
            error: null,
          };
        }),

      resetSubscription: () => set({ ...INITIAL_SUBSCRIPTION }),
    }),
    {
      name: 'tadkabudget-subscription-v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        isPro: state.isPro,
        activePlanLabel: state.activePlanLabel,
      }),
    },
  ),
);
