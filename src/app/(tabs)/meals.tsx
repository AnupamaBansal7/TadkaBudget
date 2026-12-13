import { useRouter } from 'expo-router';
import {
  ChevronDown,
  ChevronUp,
  Clock,
  Crown,
  Lock,
  RefreshCw,
  Sparkles,
  Users,
} from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import {
  Badge,
  BentoCard,
  CuteButton,
  ScreenContainer,
  TapChip,
} from '@/components/ui';
import { APPLIANCE_OPTIONS } from '@/constants/kitchenOptions';
import { Palette } from '@/constants/theme';
import { useMealPlanStore } from '@/store/useMealPlanStore';
import { useOnboardingStore } from '@/store/useOnboardingStore';
import { useSubscriptionStore } from '@/store/useSubscriptionStore';
import { MealSlotType } from '@/types/mealPlan';

const SLOTS: { slot: MealSlotType; label: string }[] = [
  { slot: 'breakfast', label: 'Breakfast' },
  { slot: 'lunch', label: 'Lunch' },
  { slot: 'snack', label: 'Snack' },
  { slot: 'dinner', label: 'Dinner' },
];

const APPLIANCE_LABELS = new Map(APPLIANCE_OPTIONS.map((a) => [a.id, a.label]));

export default function MealsScreen() {
  const router = useRouter();
  const mode = useOnboardingStore((s) => s.mode);
  const isPro = useSubscriptionStore((s) => s.isPro);
  const activePlan = useMealPlanStore((s) => s.activePlan);
  const isGenerating = useMealPlanStore((s) => s.isGenerating);
  const generatePlan = useMealPlanStore((s) => s.generatePlan);
  const swapMeal = useMealPlanStore((s) => s.swapMeal);

  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const [expandedRecipeIds, setExpandedRecipeIds] = useState<string[]>([]);

  const toggleExpanded = (id: string) => {
    setExpandedRecipeIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const selectedDay =
    activePlan?.days[selectedDayIndex] ?? activePlan?.days[0] ?? null;

  return (
    <ScreenContainer>
      <View className="flex-row items-center justify-between pt-2">
        <View>
          <Text className="text-2xl font-extrabold text-ink">Weekly Meals</Text>
          <Text className="text-xs font-medium text-ink-muted">
            {activePlan
              ? `Est. ₹${activePlan.totalEstimatedInr.toLocaleString('en-IN')} / week`
              : 'Appliance-safe, pantry-first menu'}
          </Text>
        </View>
        <CuteButton
          label={isGenerating ? 'Planning...' : 'Regenerate'}
          variant="secondary"
          size="sm"
          loading={isGenerating}
          leftIcon={<Sparkles size={14} color={Palette.text} />}
          onPress={() => void generatePlan()}
        />
      </View>

      {!activePlan ? (
        <BentoCard
          tone="sage"
          title="No meal plan yet"
          subtitle="Tap Regenerate to build your budget-locked 7-day Indian menu.">
          <CuteButton
            label="Generate 7-Day Plan"
            variant="primary"
            fullWidth
            loading={isGenerating}
            onPress={() => void generatePlan()}
          />
        </BentoCard>
      ) : (
        <>
          {/* Day 1-7 Pill Selector */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="gap-2 py-1">
            {activePlan.days.map((day, idx) => {
              const locked = idx > 0 && !isPro;
              return (
                <TapChip
                  key={day.dayIndex}
                  label={
                    locked
                      ? `🔒 D${idx + 1} · ${day.dayLabel.slice(0, 3)}`
                      : `D${idx + 1} · ${day.dayLabel.slice(0, 3)}`
                  }
                  selected={selectedDayIndex === idx}
                  tone={day.isNoNonVegDay ? 'sage' : 'turmeric'}
                  onPress={() => setSelectedDayIndex(idx)}
                />
              );
            })}
          </ScrollView>

          {selectedDayIndex > 0 && !isPro ? (
            <BentoCard
              tone="turmeric"
              elevated
              title={`Day ${selectedDayIndex + 1} (${selectedDay?.dayLabel ?? ''}) is locked`}
              subtitle="Day 1 is always free. Unlock Days 2–7 and monthly planning with Pro."
              rightSlot={<Lock size={20} color={Palette.text} />}>
              <Text className="mb-4 text-sm leading-5 text-ink-muted">
                Start your 3-day free trial (then ₹99/month) to unlock your full weekly
                menu, unlimited meal swaps, and smart Kirana grocery deductions.
              </Text>
              <CuteButton
                label="Unlock Full Week (Free Trial)"
                variant="primary"
                fullWidth
                leftIcon={<Crown size={16} color={Palette.white} />}
                onPress={() => router.push('/paywall')}
              />
            </BentoCard>
          ) : selectedDay ? (
            <View className="gap-3">
              <View className="flex-row items-center justify-between px-1">
                <Text className="text-base font-extrabold text-ink">
                  {selectedDay.dayLabel}&apos;s Menu
                </Text>
                <View className="flex-row items-center gap-2">
                  {selectedDay.isNoNonVegDay && (
                    <Badge label="Pure Veg Rule" tone="sage" />
                  )}
                  <Badge
                    label={`₹${selectedDay.totalEstimatedInr}/day`}
                    tone="turmeric"
                  />
                </View>
              </View>

              {SLOTS.map(({ slot, label }) => {
                const recipe = selectedDay.meals[slot].recipe;
                const isExpanded = expandedRecipeIds.includes(recipe.id);

                return (
                  <BentoCard
                    key={recipe.id}
                    tone="default"
                    onPress={() =>
                      router.push({
                        pathname: '/recipe/[id]',
                        params: { id: recipe.id },
                      })
                    }
                    className="p-4">
                    <View className="flex-row items-start justify-between gap-2">
                      <View className="flex-1">
                        <Text className="text-[11px] font-bold uppercase tracking-wider text-sage-600">
                          {label}
                        </Text>
                        <Text className="mt-0.5 text-base font-extrabold text-ink">
                          {recipe.emoji} {recipe.title}
                        </Text>
                      </View>
                      <Badge label={`₹${recipe.estimatedCostInr}`} tone="turmeric" />
                    </View>

                    <View className="mt-2.5 flex-row flex-wrap gap-1.5">
                      <Badge
                        label={`${recipe.prepTimeMins} mins`}
                        tone="neutral"
                        icon={<Clock size={11} color={Palette.textMuted} />}
                      />
                      <Badge
                        label={`${recipe.macros.calories} kcal • ${recipe.macros.proteinG}g P`}
                        tone="sage"
                      />
                      {recipe.appliancesUsed.map((appId) => (
                        <Badge
                          key={appId}
                          label={APPLIANCE_LABELS.get(appId) ?? appId}
                          tone="neutral"
                        />
                      ))}
                    </View>

                    <View className="mt-3 flex-row items-center justify-between border-t border-cream-border pt-2.5">
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Swap ${recipe.title}`}
                        onPress={(e) => {
                          e.stopPropagation();
                          swapMeal(selectedDay.dayIndex, slot);
                        }}
                        className="flex-row items-center gap-1.5 rounded-xl bg-cream-soft px-3 py-1.5">
                        <RefreshCw size={13} color={Palette.text} />
                        <Text className="text-xs font-bold text-ink">Swap Dish</Text>
                      </Pressable>

                      {mode === 'family' && recipe.memberPortions.length > 0 && (
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`Toggle family portions for ${recipe.title}`}
                          onPress={(e) => {
                            e.stopPropagation();
                            toggleExpanded(recipe.id);
                          }}
                          className="flex-row items-center gap-1 rounded-xl bg-sage-50 px-3 py-1.5">
                          <Users size={13} color={Palette.primaryDark} />
                          <Text className="text-xs font-bold text-sage-600">
                            Family Portions ({recipe.memberPortions.length})
                          </Text>
                          {isExpanded ? (
                            <ChevronUp size={14} color={Palette.primaryDark} />
                          ) : (
                            <ChevronDown size={14} color={Palette.primaryDark} />
                          )}
                        </Pressable>
                      )}
                    </View>

                    {mode === 'family' &&
                      isExpanded &&
                      recipe.memberPortions.length > 0 && (
                        <View className="mt-3 gap-2 rounded-2xl bg-cream-soft p-3">
                          {recipe.memberPortions.map((portion) => (
                            <View
                              key={portion.memberId}
                              className="flex-row items-center justify-between gap-2">
                              <Text className="text-xs font-bold text-ink">
                                {portion.memberName}
                              </Text>
                              <Text className="flex-1 text-right text-xs font-medium text-ink-muted">
                                {portion.portionText}
                                {portion.proteinAddon ? ` ${portion.proteinAddon}` : ''}
                              </Text>
                            </View>
                          ))}
                        </View>
                      )}
                  </BentoCard>
                );
              })}
            </View>
          ) : null}
        </>
      )}
    </ScreenContainer>
  );
}
