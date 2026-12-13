import {
  getEstimatedPriceInr,
  getStaplesByCategory,
  INDIAN_STAPLES,
  StapleCategory,
} from '@/data/indianStaples';

describe('Indian staples dataset', () => {
  it('contains at least 60 typed Indian staples with unique IDs', () => {
    expect(INDIAN_STAPLES.length).toBeGreaterThanOrEqual(60);

    const ids = new Set(INDIAN_STAPLES.map((item) => item.id));
    expect(ids.size).toBe(INDIAN_STAPLES.length);
  });

  it('covers all 5 required pantry categories and key Indian staples', () => {
    const categories: StapleCategory[] = [
      'pulses_dals',
      'grains_millets',
      'proteins',
      'vegetables',
      'spices_oils',
    ];

    for (const category of categories) {
      expect(getStaplesByCategory(category).length).toBeGreaterThan(0);
    }

    const ids = new Set(INDIAN_STAPLES.map((item) => item.id));
    for (const expectedId of [
      'toor-dal',
      'wheat-atta',
      'daily-rice',
      'jowar-flour',
      'bajra-flour',
      'ragi-flour',
      'poha',
      'suji',
      'soya-chunks',
      'paneer',
      'eggs',
      'curd-dahi',
      'peanuts',
    ]) {
      expect(ids.has(expectedId)).toBe(true);
    }
  });

  it('has valid pricing and macro values for every item', () => {
    for (const item of INDIAN_STAPLES) {
      expect(item.avgPricePerKgOrUnitInr).toBeGreaterThan(0);
      expect(item.gramsPerUnit).toBeGreaterThan(0);
      expect(item.caloriesPer100g).toBeGreaterThanOrEqual(0);
      expect(item.proteinPer100g).toBeGreaterThanOrEqual(0);
      expect(item.carbsPer100g).toBeGreaterThanOrEqual(0);
      expect(item.fatPer100g).toBeGreaterThanOrEqual(0);
      expect(item.dietTags.length).toBeGreaterThan(0);
    }
  });

  it('applies Metro > Tier-2 > Town price multipliers accurately', () => {
    const toor = INDIAN_STAPLES.find((item) => item.id === 'toor-dal');
    expect(toor).toBeDefined();
    if (!toor) return;

    const metro = getEstimatedPriceInr(toor, 'metro');
    const tier2 = getEstimatedPriceInr(toor, 'tier2');
    const town = getEstimatedPriceInr(toor, 'town');

    expect(metro).toBeGreaterThan(tier2);
    expect(tier2).toBeGreaterThan(town);
  });

  it('excludes onion, garlic, and root vegetables from Jain diet tags', () => {
    const restrictedForJain = ['onion', 'garlic', 'potato', 'carrot', 'beetroot'];
    for (const id of restrictedForJain) {
      const item = INDIAN_STAPLES.find((staple) => staple.id === id);
      expect(item?.dietTags.includes('jain')).toBe(false);
    }
  });
});
