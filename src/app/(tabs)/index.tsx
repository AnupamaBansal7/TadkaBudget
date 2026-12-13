import { useRouter } from 'expo-router';
import {
  Clock,
  Flame,
  RefreshCw,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Utensils,
} from 'lucide-react-native';
import React, { useEffect } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { AnimatedCheckButton } from '@/components/meals/AnimatedCheckButton';
import {
  Badge,
  BentoCard,
  CuteButton,
  ProgressPill,
  ScreenContainer,
} from '@/components/ui';
import { Palette } from '@/constants/theme';
import { useMealPlanStore } from '@/store/useMealPlanStore';
import { useOnboardingStore } from '@/store/useOnboardingStore';
import {
  formatDateKey,
  getTodayDayIndex,
  useStreakStore,
} from '@/store/useStreakStore';
import { MealSlotType } from '@/types/mealPlan';

const SLOT_ORDER: { slot: MealSlotType; label: string }[] = [
  { slot: 'breakfast', label: 'Breakfast' },
  { slot: 'lunch', label: 'Lunch' },
  { slot: 'snack', label: 'Evening Snack' },
  { slot: 'dinner', label: 'Dinner' },
];

export default function HomeScreen() {
  const router = useRouter();
  const members = useOnboardingStore((s) => s.members);
  const budgetInr = useOnboardingStore((s) => s.budgetInr);
  const activePlan = useMealPlanStore((s) => s.activePlan);
  const groceryList = useMealPlanStore((s) => s.groceryList);
  const isGenerating = useMealPlanStore((s) => s.isGenerating);
  const error = useMealPlanStore((s) => s.error);
  const generatePlan = useMealPlanStore((s) => s.generatePlan);
  const swapMeal = useMealPlanStore((s) => s.swapMeal);
  const markAteOutside = useMealPlanStore((s) => s.markAteOutside);

  const currentStreak = useStreakStore((s) => s.currentStreak);
  const freezesRemainingThisWeek = useStreakStore((s) => s.freezesRemainingThisWeek);
  const lastFreezeDate = useStreakStore((s) => s.lastFreezeDate);
  const completedMealsByDate = useStreakStore((s) => s.completedMealsByDate);
  const toggleMealComplete = useStreakStore((s) => s.toggleMealComplete);
  const markSlotHandled = useStreakStore((s) => s.markSlotHandled);
  const applyStreakFreeze = useStreakStore((s) => s.useStreakFreeze);

  useEffect(() => {
    if (!activePlan && !isGenerating && !error) {
      void generatePlan();
    }
  }, [activePlan, isGenerating, error, generatePlan]);

  const todayKey = formatDateKey();
  const todayDayIndex = getTodayDayIndex();
  const todayPlan =
    activePlan?.days[todayDayIndex] ?? activePlan?.days[0] ?? null;

  const checkedSlots = completedMealsByDate[todayKey] ?? [];
  const primaryMember = members[0];
  const targetCalories = primaryMember?.targets.dailyCalories ?? 1800;
  const targetProteinG = primaryMember?.targets.dailyProteinG ?? 65;

  const checkedTotals = SLOT_ORDER.reduce(
    (acc, { slot }) => {
      if (!checkedSlots.includes(slot) || !todayPlan) return acc;
      const recipe = todayPlan.meals[slot].recipe;
      return {
        calories: acc.calories + recipe.macros.calories,
        proteinG: acc.proteinG + recipe.macros.proteinG,
      };
    },
    { calories: 0, proteinG: 0 },
  );

  const spentInr = groceryList?.totalEstimatedInr ?? activePlan?.totalEstimatedInr ?? 0;
  const targetBudgetInr = groceryList?.budgetInr ?? budgetInr;
  const budgetRatio = targetBudgetInr > 0 ? spentInr / targetBudgetInr : 0;
  const budgetTone =
    budgetRatio > 1 ? 'terracotta' : budgetRatio > 0.85 ? 'turmeric' : 'sage';

  return (
    <ScreenContainer>
      {/* Header */}
      <View className="flex-row items-center justify-between pt-2">
        <View>
          <Text className="text-xs font-bold uppercase tracking-widest text-sage-600">
            Namaste, {primaryMember?.name ?? 'Kitchen Friend'}
          </Text>
          <Text className="mt-0.5 text-3xl font-extrabold tracking-tight text-ink">
            TadkaBudget
          </Text>
        </View>
        {todayPlan && (
          <Badge
            label={todayPlan.dayLabel}
            tone={todayPlan.isNoNonVegDay ? 'sage' : 'turmeric'}
          />
        )}
      </View>

      {/* Top Bento Row: Flame Streak + Budget Health */}
      <View className="flex-row gap-3">
        <BentoCard
          tone="turmeric"
          className="flex-1"
          title={`${currentStreak}d Streak`}
          subtitle={`${checkedSlots.length}/4 meals today`}
          rightSlot={<Flame size={20} color={Palette.accentDark} />}>
          <View className="gap-2">
            <Badge
              label={
                lastFreezeDate === todayKey
                  ? 'Freeze Active Today'
                  : `${freezesRemainingThisWeek} Freeze Left`
              }
              tone={freezesRemainingThisWeek > 0 ? 'neutral' : 'terracotta'}
              icon={<Snowflake size={12} color={Palette.textMuted} />}
            />
            {freezesRemainingThisWeek > 0 && lastFreezeDate !== todayKey && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Use weekly streak freeze"
                onPress={() => applyStreakFreeze(todayKey)}
                className="self-start rounded-full bg-surface px-2.5 py-1">
                <Text className="text-[11px] font-bold text-ink">Use Freeze</Text>
              </Pressable>
            )}
          </View>
        </BentoCard>

        <BentoCard
          tone={budgetTone}
          className="flex-1"
          title="Budget Health"
          subtitle={`₹${spentInr.toLocaleString('en-IN')} / ₹${targetBudgetInr.toLocaleString('en-IN')}`}>
          <ProgressPill
            progress={budgetRatio}
            tone={budgetTone}
            height="md"
            labelLeft={budgetRatio <= 1 ? 'Within lock' : 'Over budget'}
            labelRight={`${Math.round(budgetRatio * 100)}%`}
          />
        </BentoCard>
      </View>

      {/* Today's Macro Target */}
      <BentoCard
        tone="default"
        title="Today's Macro Target"
        subtitle="Progress updates automatically as you check off meals"
        rightSlot={<Sparkles size={18} color={Palette.primaryDark} />}>
        <View className="gap-3">
          <ProgressPill
            progress={checkedTotals.calories / Math.max(1, targetCalories)}
            tone="sage"
            labelLeft="Calories Checked"
            labelRight={`${checkedTotals.calories} / ${targetCalories} kcal`}
          />
          <ProgressPill
            progress={checkedTotals.proteinG / Math.max(1, targetProteinG)}
            tone="turmeric"
            labelLeft="Protein Checked"
            labelRight={`${checkedTotals.proteinG} / ${targetProteinG} g`}
          />
        </View>
      </BentoCard>

      {/* Loading / Error / Today's Interactive Meal Checklist */}
      {isGenerating && !todayPlan ? (
        <BentoCard tone="sage" title="Warming up your Rasoi...">
          <View className="items-center gap-3 py-6">
            <ActivityIndicator size="large" color={Palette.primaryDark} />
            <Text className="text-center text-sm font-medium text-ink-muted">
              Matching your pantry staples, appliances, and ₹ budget into a 7-day menu.
            </Text>
          </View>
        </BentoCard>
      ) : error && !todayPlan ? (
        <BentoCard tone="terracotta" title="Could not load meal plan" subtitle={error}>
          <CuteButton
            label="Try Again"
            variant="primary"
            onPress={() => void generatePlan()}
          />
        </BentoCard>
      ) : todayPlan ? (
        <View className="gap-3">
          <View className="flex-row items-center justify-between px-1">
            <Text className="text-lg font-extrabold text-ink">
              Today&apos;s Meal Checklist
            </Text>
            <Text className="text-xs font-semibold text-ink-muted">
              Tap dish for recipe & timer
            </Text>
          </View>

          {todayPlan.dayNote && (
            <BentoCard
              tone="cream"
              rightSlot={<ShieldCheck size={16} color={Palette.primaryDark} />}>
              <Text className="text-xs font-semibold text-ink-muted">
                {todayPlan.dayNote}
              </Text>
            </BentoCard>
          )}

          {SLOT_ORDER.map(({ slot, label }) => {
            const recipe = todayPlan.meals[slot].recipe;
            const isChecked = checkedSlots.includes(slot);
            const isAteOutside = Boolean(recipe.ateOutside);

            return (
              <BentoCard
                key={recipe.id}
                tone={isChecked ? 'sage' : 'default'}
                className="p-4">
                <View className="flex-row items-start gap-3">
                  <View className="pt-0.5">
                    <AnimatedCheckButton
                      checked={isChecked}
                      accessibilityLabel={`Mark ${label} complete`}
                      onToggle={() => toggleMealComplete(todayKey, slot)}
                    />
                  </View>

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Open recipe for ${recipe.title}`}
                    onPress={() =>
                      router.push({
                        pathname: '/recipe/[id]',
                        params: { id: recipe.id },
                      })
                    }
                    className="flex-1">
                    <View className="flex-row items-center justify-between">
                      <Text className="text-[11px] font-bold uppercase tracking-wider text-sage-600">
                        {label}
                      </Text>
                      <Text className="text-xs font-bold text-ink-muted">
                        ₹{recipe.estimatedCostInr}
                      </Text>
                    </View>

                    <Text
                      className={`mt-0.5 text-base font-extrabold ${
                        isChecked ? 'text-ink-muted line-through' : 'text-ink'
                      }`}>
                      {recipe.emoji} {recipe.title}
                    </Text>

                    <View className="mt-2 flex-row flex-wrap items-center gap-2">
                      <Badge
                        label={`${recipe.prepTimeMins}m`}
                        tone="neutral"
                        icon={<Clock size={11} color={Palette.textMuted} />}
                      />
                      <Badge
                        label={`${recipe.macros.calories} kcal • ${recipe.macros.proteinG}g P`}
                        tone="turmeric"
                      />
                      {isAteOutside && (
                        <Badge label="Ate Outside" tone="terracotta" />
                      )}
                    </View>
                  </Pressable>
                </View>

                <View className="mt-3 flex-row gap-2 border-t border-cream-border pt-2.5">
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Swap ${label} meal`}
                    onPress={() => swapMeal(todayPlan.dayIndex, slot)}
                    className="flex-1 flex-row items-center justify-center gap-1.5 rounded-xl bg-cream-soft py-2">
                    <RefreshCw size={13} color={Palette.text} />
                    <Text className="text-xs font-bold text-ink">Swap</Text>
                  </Pressable>

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={
                      isAteOutside ? `Undo ate outside for ${label}` : `Mark ${label} as ate outside`
                    }
                    onPress={() => {
                      markAteOutside(todayPlan.dayIndex, slot);
                      markSlotHandled(todayKey, slot);
                    }}
                    className={`flex-1 flex-row items-center justify-center gap-1.5 rounded-xl py-2 ${
                      isAteOutside ? 'bg-terracotta-100' : 'bg-cream-soft'
                    }`}>
                    <Utensils size={13} color={Palette.accentDark} />
                    <Text className="text-xs font-bold text-terracotta-600">
                      {isAteOutside ? 'Undo Outside' : 'Ate Outside'}
                    </Text>
                  </Pressable>
                </View>
              </BentoCard>
            );
          })}
        </View>
      ) : (
        <BentoCard
          tone="sage"
          title="Ready to cook?"
          subtitle="Tap below to generate your budget-locked Indian meal plan.">
          <CuteButton
            label="Generate Meal Plan"
            variant="primary"
            fullWidth
            onPress={() => void generatePlan()}
          />
        </BentoCard>
      )}
    </ScreenContainer>
  );
}
