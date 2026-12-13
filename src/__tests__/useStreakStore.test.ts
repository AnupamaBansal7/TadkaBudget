import {
  formatDateKey,
  getPreviousDateKey,
  useStreakStore,
} from '@/store/useStreakStore';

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
  },
}));

describe('useStreakStore', () => {
  beforeEach(() => {
    mockStorage.clear();
    useStreakStore.getState().resetStreaks();
  });

  it('toggles daily meals and increments streak when 3/4 slots are checked', () => {
    const store = useStreakStore.getState();
    const today = '2026-12-13';

    store.toggleMealComplete(today, 'breakfast');
    store.toggleMealComplete(today, 'lunch');
    expect(useStreakStore.getState().currentStreak).toBe(0);
    expect(useStreakStore.getState().completedMealsByDate[today]).toEqual([
      'breakfast',
      'lunch',
    ]);

    // 3rd meal triggers daily streak credit
    store.toggleMealComplete(today, 'dinner');
    expect(useStreakStore.getState().currentStreak).toBe(1);
    expect(useStreakStore.getState().longestStreak).toBe(1);
    expect(useStreakStore.getState().lastCompletedDate).toBe(today);

    // Unchecking back below 3 rolls back today's credit
    store.toggleMealComplete(today, 'dinner');
    expect(useStreakStore.getState().currentStreak).toBe(0);
    expect(useStreakStore.getState().lastCompletedDate).toBeNull();
  });

  it('increments streak on consecutive days', () => {
    const store = useStreakStore.getState();
    const day1 = '2026-12-12';
    const day2 = '2026-12-13';

    store.toggleMealComplete(day1, 'breakfast');
    store.toggleMealComplete(day1, 'lunch');
    store.toggleMealComplete(day1, 'dinner');
    expect(useStreakStore.getState().currentStreak).toBe(1);

    store.toggleMealComplete(day2, 'breakfast');
    store.toggleMealComplete(day2, 'lunch');
    store.toggleMealComplete(day2, 'snack');
    expect(useStreakStore.getState().currentStreak).toBe(2);
    expect(useStreakStore.getState().longestStreak).toBe(2);
  });

  it('protects streak with weekly freeze and resets weekly freeze count', () => {
    const store = useStreakStore.getState();
    const day1 = '2026-12-11';
    const missedDay = '2026-12-12';
    const day3 = '2026-12-13';

    store.toggleMealComplete(day1, 'breakfast');
    store.toggleMealComplete(day1, 'lunch');
    store.toggleMealComplete(day1, 'dinner');
    expect(useStreakStore.getState().currentStreak).toBe(1);

    // Use the weekly freeze for the missed day
    const used = useStreakStore.getState().useStreakFreeze(missedDay);
    expect(used).toBe(true);
    expect(useStreakStore.getState().freezesRemainingThisWeek).toBe(0);

    // Second freeze attempt in same week should fail
    expect(useStreakStore.getState().useStreakFreeze(day3)).toBe(false);

    // Completing day3 continues the streak seamlessly
    useStreakStore.getState().toggleMealComplete(day3, 'breakfast');
    useStreakStore.getState().toggleMealComplete(day3, 'lunch');
    useStreakStore.getState().toggleMealComplete(day3, 'dinner');
    expect(useStreakStore.getState().currentStreak).toBe(2);

    // Reset weekly freeze restores 1 freeze
    useStreakStore.getState().resetWeeklyFreeze();
    expect(useStreakStore.getState().freezesRemainingThisWeek).toBe(1);
  });

  it('formats local date keys and yesterday accurately', () => {
    expect(formatDateKey(new Date(2026, 11, 13))).toBe('2026-12-13');
    expect(getPreviousDateKey('2026-12-01')).toBe('2026-11-30');
  });
});
