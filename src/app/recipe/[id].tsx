import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  Clock,
  Pause,
  Play,
  RotateCcw,
  Utensils,
  X,
} from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  Badge,
  BentoCard,
  CuteButton,
  ProgressPill,
} from '@/components/ui';
import { APPLIANCE_OPTIONS } from '@/constants/kitchenOptions';
import { Palette } from '@/constants/theme';
import { useMealPlanStore } from '@/store/useMealPlanStore';
import { MealSlotType, RecipeDetail } from '@/types/mealPlan';

const APPLIANCE_LABELS = new Map(APPLIANCE_OPTIONS.map((a) => [a.id, a.label]));

function formatTimer(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function RecipeModalScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const activePlan = useMealPlanStore((s) => s.activePlan);

  const recipe: RecipeDetail | null = useMemo(() => {
    if (!activePlan || !id) return null;
    const slots: MealSlotType[] = ['breakfast', 'lunch', 'snack', 'dinner'];
    for (const day of activePlan.days) {
      for (const slot of slots) {
        if (day.meals[slot].recipe.id === id) {
          return day.meals[slot].recipe;
        }
      }
    }
    return null;
  }, [activePlan, id]);

  const initialSeconds = (recipe?.prepTimeMins ?? 15) * 60;
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    if (!isRunning) return;
    const timerId = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerId);
  }, [isRunning]);

  const handleResetTimer = () => {
    setIsRunning(false);
    setSecondsLeft(initialSeconds);
  };

  if (!recipe) {
    return (
      <SafeAreaView className="flex-1 bg-cream px-5 pt-4">
        <BentoCard
          tone="terracotta"
          title="Recipe not found"
          subtitle="Generate or select a meal from your dashboard first.">
          <CuteButton
            label="Close"
            variant="primary"
            onPress={() => router.back()}
          />
        </BentoCard>
      </SafeAreaView>
    );
  }

  const elapsedProgress =
    initialSeconds > 0 ? (initialSeconds - secondsLeft) / initialSeconds : 1;

  return (
    <SafeAreaView edges={['top', 'bottom', 'left', 'right']} className="flex-1 bg-cream">
      {/* Modal Header */}
      <View className="flex-row items-center justify-between border-b border-cream-border px-5 py-3">
        <Badge label={recipe.slot.toUpperCase()} tone="sage" />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close recipe"
          onPress={() => router.back()}
          className="h-9 w-9 items-center justify-center rounded-full border border-cream-border bg-surface">
          <X size={18} color={Palette.text} />
        </Pressable>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerClassName="gap-4 px-5 py-4 pb-10"
        showsVerticalScrollIndicator={false}>
        {/* Title & Summary */}
        <View>
          <Text className="text-3xl font-extrabold tracking-tight text-ink">
            {recipe.emoji} {recipe.title}
          </Text>
          <View className="mt-2.5 flex-row flex-wrap gap-2">
            <Badge label={`₹${recipe.estimatedCostInr}`} tone="turmeric" />
            <Badge
              label={`${recipe.prepTimeMins} mins`}
              tone="neutral"
              icon={<Clock size={12} color={Palette.textMuted} />}
            />
            {recipe.appliancesUsed.map((appId) => (
              <Badge
                key={appId}
                label={APPLIANCE_LABELS.get(appId) ?? appId}
                tone="sage"
                icon={<Utensils size={11} color={Palette.primaryDark} />}
              />
            ))}
          </View>
        </View>

        {/* Macros Card */}
        <BentoCard tone="cream" title="Nutrition Breakdown">
          <View className="flex-row justify-between gap-2">
            {[
              { label: 'Calories', value: `${recipe.macros.calories}`, unit: 'kcal' },
              { label: 'Protein', value: `${recipe.macros.proteinG}g`, unit: 'P' },
              { label: 'Carbs', value: `${recipe.macros.carbsG}g`, unit: 'C' },
              { label: 'Fats', value: `${recipe.macros.fatG}g`, unit: 'F' },
            ].map((item) => (
              <View
                key={item.label}
                className="flex-1 items-center rounded-2xl border border-cream-border bg-surface py-2.5">
                <Text className="text-base font-extrabold text-ink">{item.value}</Text>
                <Text className="text-[11px] font-semibold text-ink-muted">
                  {item.label}
                </Text>
              </View>
            ))}
          </View>
        </BentoCard>

        {/* Interactive Cooking Timer */}
        <BentoCard
          tone="turmeric"
          title="Cooking Timer"
          subtitle={secondsLeft === 0 ? 'Dish should be ready!' : 'Stay hands-free in the kitchen'}
          rightSlot={
            <Text className="font-mono text-2xl font-extrabold text-ink">
              {formatTimer(secondsLeft)}
            </Text>
          }>
          <ProgressPill
            progress={elapsedProgress}
            tone={secondsLeft === 0 ? 'sage' : 'terracotta'}
            height="sm"
          />
          <View className="mt-3 flex-row gap-2.5">
            <CuteButton
              label={isRunning ? 'Pause' : secondsLeft === 0 ? 'Done' : 'Start Timer'}
              variant="primary"
              size="sm"
              className="flex-1"
              disabled={secondsLeft === 0}
              leftIcon={
                isRunning ? (
                  <Pause size={14} color={Palette.white} />
                ) : (
                  <Play size={14} color={Palette.white} />
                )
              }
              onPress={() => setIsRunning((prev) => !prev)}
            />
            <CuteButton
              label="Reset"
              variant="outline"
              size="sm"
              leftIcon={<RotateCcw size={14} color={Palette.text} />}
              onPress={handleResetTimer}
            />
          </View>
        </BentoCard>

        {/* Ingredients */}
        <BentoCard title="Ingredients (Indian Kitchen Units)">
          <View className="gap-2">
            {recipe.ingredients.map((ing, idx) => (
              <View
                key={`${ing.name}-${idx}`}
                className="flex-row items-center justify-between border-b border-cream-border pb-2 last:border-b-0 last:pb-0">
                <Text className="flex-1 text-sm font-semibold text-ink">
                  {ing.name}
                </Text>
                <Badge label={ing.quantityText} tone="neutral" />
              </View>
            ))}
          </View>
        </BentoCard>

        {/* Steps */}
        <BentoCard title="Step-by-Step Method">
          <View className="gap-3">
            {recipe.steps.map((step, index) => (
              <View key={index} className="flex-row items-start gap-3">
                <View className="h-7 w-7 items-center justify-center rounded-full bg-sage-100">
                  <Text className="text-xs font-extrabold text-sage-600">
                    {index + 1}
                  </Text>
                </View>
                <Text className="flex-1 text-sm leading-5 text-ink">{step}</Text>
              </View>
            ))}
          </View>
        </BentoCard>

        {/* Family / Member Portions */}
        {recipe.memberPortions.length > 0 && (
          <BentoCard tone="sage" title="Serving Portions">
            <View className="gap-2">
              {recipe.memberPortions.map((portion) => (
                <View
                  key={portion.memberId}
                  className="rounded-2xl bg-surface p-3">
                  <View className="flex-row items-center justify-between">
                    <Text className="text-sm font-bold text-ink">
                      {portion.memberName}
                    </Text>
                    <Text className="text-xs font-semibold text-sage-600">
                      {portion.estimatedCalories} kcal • {portion.estimatedProteinG}g P
                    </Text>
                  </View>
                  <Text className="mt-1 text-xs font-medium text-ink-muted">
                    {portion.portionText}
                    {portion.proteinAddon ? ` (${portion.proteinAddon})` : ''}
                  </Text>
                </View>
              ))}
            </View>
          </BentoCard>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
