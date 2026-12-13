import React from 'react';
import { Text, View } from 'react-native';

import { Badge, BentoCard, ScreenContainer } from '@/components/ui';

export default function MealsScreen() {
  return (
    <ScreenContainer>
      <Text className="pt-2 text-2xl font-extrabold text-ink">Weekly Meals</Text>
      <BentoCard
        tone="sage"
        title="Pantry-First Meal Planner"
        subtitle="Breakfast, Lunch, Evening Snack & Dinner tailored to your appliances">
        <Text className="text-sm leading-5 text-ink-muted">
          Your budget-locked Indian meal plan with 1-tap swaps and katori/roti portion sizes
          will appear here once onboarding is connected in Phases 3–5.
        </Text>
        <View className="mt-3 flex-row gap-2">
          <Badge label="Appliance Safe" tone="sage" />
          <Badge label="Under ₹150/day" tone="turmeric" />
        </View>
      </BentoCard>
    </ScreenContainer>
  );
}
