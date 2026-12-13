import { useOnboardingStore } from '@/store/useOnboardingStore';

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

describe('useOnboardingStore', () => {
  beforeEach(() => {
    mockStorage.clear();
    useOnboardingStore.getState().resetAll();
  });

  it('starts with sensible Indian kitchen defaults and computes member targets', () => {
    const state = useOnboardingStore.getState();
    expect(state.hasCompletedOnboarding).toBe(false);
    expect(state.planDuration).toBe('weekly');
    expect(state.budgetInr).toBe(1500);
    expect(state.appliances).toEqual(['gas_stove', 'pressure_cooker']);
    expect(state.members).toHaveLength(1);
    expect(state.members[0].targets.dailyCalories).toBeGreaterThan(1200);
    expect(state.members[0].targets.bmi).toBeGreaterThan(10);
  });

  it('scales budget on planDuration switch and clamps custom budget', () => {
    const { setPlanDuration, setBudgetInr } = useOnboardingStore.getState();
    setPlanDuration('monthly');
    expect(useOnboardingStore.getState().budgetInr).toBe(6000);

    setPlanDuration('weekly');
    expect(useOnboardingStore.getState().budgetInr).toBe(1500);

    setBudgetInr(50);
    expect(useOnboardingStore.getState().budgetInr).toBe(200);
  });

  it('handles diet type, jain rule auto-enable, and appliances floor', () => {
    const store = useOnboardingStore.getState();
    store.setDietType('jain');
    expect(useOnboardingStore.getState().culturalRules).toContain('no_onion_garlic');

    store.toggleAppliance('pressure_cooker');
    expect(useOnboardingStore.getState().appliances).toEqual(['gas_stove']);

    // Cannot remove the last remaining appliance
    store.toggleAppliance('gas_stove');
    expect(useOnboardingStore.getState().appliances).toEqual(['gas_stove']);
  });

  it('manages pantry stock and useSoon toggles', () => {
    const store = useOnboardingStore.getState();
    store.togglePantryItem('paneer');
    expect(useOnboardingStore.getState().pantryItems.paneer).toEqual({
      inStock: true,
      useSoon: false,
    });

    store.togglePantryUseSoon('paneer');
    expect(useOnboardingStore.getState().pantryItems.paneer).toEqual({
      inStock: true,
      useSoon: true,
    });

    store.togglePantryItem('paneer');
    expect(useOnboardingStore.getState().pantryItems.paneer).toBeUndefined();
  });

  it('supports family mode member management and recomputes nutrition targets', () => {
    const store = useOnboardingStore.getState();
    store.setMode('family');
    store.addMember({
      name: 'Rohan',
      age: 30,
      gender: 'male',
      heightCm: 178,
      weightKg: 76,
      activityLevel: 'active',
      goal: 'muscle_gain',
    });

    const afterAdd = useOnboardingStore.getState();
    expect(afterAdd.members).toHaveLength(2);
    const rohan = afterAdd.members[1];
    expect(rohan.name).toBe('Rohan');
    const prevCalories = rohan.targets.dailyCalories;

    afterAdd.updateMember(rohan.id, { goal: 'fat_loss' });
    const updatedRohan = useOnboardingStore.getState().members[1];
    expect(updatedRohan.targets.dailyCalories).toBeLessThan(prevCalories);

    useOnboardingStore.getState().removeMember(rohan.id);
    expect(useOnboardingStore.getState().members).toHaveLength(1);

    // Cannot remove the last member
    const lastId = useOnboardingStore.getState().members[0].id;
    useOnboardingStore.getState().removeMember(lastId);
    expect(useOnboardingStore.getState().members).toHaveLength(1);
  });

  it('completes and resets onboarding status cleanly', () => {
    const store = useOnboardingStore.getState();
    store.completeOnboarding();
    expect(useOnboardingStore.getState().hasCompletedOnboarding).toBe(true);

    store.redoOnboarding();
    expect(useOnboardingStore.getState().hasCompletedOnboarding).toBe(false);
  });

  it('hydrates persisted state from AsyncStorage via rehydrate', async () => {
    useOnboardingStore.getState().setHasHydrated(false);
    await useOnboardingStore.persist.rehydrate();
    expect(useOnboardingStore.getState().hasHydrated).toBe(true);
  });
});
