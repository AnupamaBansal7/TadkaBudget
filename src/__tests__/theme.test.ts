import { Palette, Radii, Spacing } from '@/constants/tokens';

describe('TadkaBudget design system tokens', () => {
  it('defines the required warm pastel kitchen palette', () => {
    expect(Palette.background).toBe('#FFFDF7');
    expect(Palette.surface).toBe('#FFFFFF');
    expect(Palette.primary).toBe('#7FB069');
    expect(Palette.secondary).toBe('#F4C430');
    expect(Palette.accent).toBe('#E07A5F');
    expect(Palette.text).toBe('#2D2424');
  });

  it('uses soft rounded-3xl bento radius and positive spacing scale', () => {
    expect(Radii.bento).toBe(24);
    expect(Spacing.lg).toBeGreaterThan(Spacing.md);
  });
});
