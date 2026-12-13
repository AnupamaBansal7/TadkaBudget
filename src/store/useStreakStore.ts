import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { MealSlotType } from '@/types/mealPlan';

export function formatDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getPreviousDateKey(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() - 1);
  return formatDateKey(dt);
}

export function getTodayDayIndex(date: Date = new Date()): number {
  // Convert JS Sun=0..Sat=6 to Mon=0..Sun=6 matching MealPlan.days
  const day = date.getDay();
  return day === 0 ? 6 : day - 1;
}

export interface StreakState {
  currentStreak: number;
  longestStreak: number;
  freezesRemainingThisWeek: number;
  lastCompletedDate: string | null;
  lastFreezeDate: string | null;
  completedMealsByDate: Record<string, MealSlotType[]>;

  toggleMealComplete: (date: string, slot: MealSlotType) => void;
  markSlotHandled: (date: string, slot: MealSlotType) => void;
  useStreakFreeze: (date?: string) => boolean;
  resetWeeklyFreeze: () => void;
  resetStreaks: () => void;
}

const INITIAL_STREAK_STATE = {
  currentStreak: 0,
  longestStreak: 0,
  freezesRemainingThisWeek: 1,
  lastCompletedDate: null as string | null,
  lastFreezeDate: null as string | null,
  completedMealsByDate: {} as Record<string, MealSlotType[]>,
};

function applyDayCompletionCheck(
  state: Pick<
    StreakState,
    'currentStreak' | 'longestStreak' | 'lastCompletedDate' | 'lastFreezeDate'
  >,
  date: string,
  nextSlots: MealSlotType[],
) {
  const qualifies = nextSlots.length >= 3;
  const yesterday = getPreviousDateKey(date);

  if (qualifies && state.lastCompletedDate !== date) {
    const isConsecutive =
      state.lastCompletedDate === null ||
      state.lastCompletedDate === yesterday ||
      state.lastFreezeDate === yesterday ||
      state.lastFreezeDate === date;

    const nextStreak = isConsecutive ? state.currentStreak + 1 : 1;
    return {
      currentStreak: nextStreak,
      longestStreak: Math.max(state.longestStreak, nextStreak),
      lastCompletedDate: date,
    };
  }

  if (!qualifies && state.lastCompletedDate === date) {
    return {
      currentStreak: Math.max(0, state.currentStreak - 1),
      longestStreak: state.longestStreak,
      lastCompletedDate: null,
    };
  }

  return {
    currentStreak: state.currentStreak,
    longestStreak: state.longestStreak,
    lastCompletedDate: state.lastCompletedDate,
  };
}

export const useStreakStore = create<StreakState>()(
  persist(
    (set) => ({
      ...INITIAL_STREAK_STATE,

      toggleMealComplete: (date, slot) =>
        set((state) => {
          const existing = state.completedMealsByDate[date] ?? [];
          const hasSlot = existing.includes(slot);
          const nextSlots = hasSlot
            ? existing.filter((s) => s !== slot)
            : [...existing, slot];

          const streakUpdate = applyDayCompletionCheck(state, date, nextSlots);

          return {
            ...streakUpdate,
            completedMealsByDate: {
              ...state.completedMealsByDate,
              [date]: nextSlots,
            },
          };
        }),

      markSlotHandled: (date, slot) =>
        set((state) => {
          const existing = state.completedMealsByDate[date] ?? [];
          if (existing.includes(slot)) return state;
          const nextSlots = [...existing, slot];
          const streakUpdate = applyDayCompletionCheck(state, date, nextSlots);
          return {
            ...streakUpdate,
            completedMealsByDate: {
              ...state.completedMealsByDate,
              [date]: nextSlots,
            },
          };
        }),

      useStreakFreeze: (date = formatDateKey()) => {
        let applied = false;
        set((state) => {
          if (state.freezesRemainingThisWeek <= 0) {
            applied = false;
            return state;
          }
          applied = true;
          return {
            freezesRemainingThisWeek: state.freezesRemainingThisWeek - 1,
            lastFreezeDate: date,
          };
        });
        return applied;
      },

      resetWeeklyFreeze: () =>
        set({
          freezesRemainingThisWeek: 1,
          lastFreezeDate: null,
        }),

      resetStreaks: () => set({ ...INITIAL_STREAK_STATE }),
    }),
    {
      name: 'tadkabudget-streak-v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        currentStreak: state.currentStreak,
        longestStreak: state.longestStreak,
        freezesRemainingThisWeek: state.freezesRemainingThisWeek,
        lastCompletedDate: state.lastCompletedDate,
        lastFreezeDate: state.lastFreezeDate,
        completedMealsByDate: state.completedMealsByDate,
      }),
    },
  ),
);
