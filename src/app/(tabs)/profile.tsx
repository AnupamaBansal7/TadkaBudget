import React from 'react';
import { Text, View } from 'react-native';

import { Badge, BentoCard, ScreenContainer } from '@/components/ui';

export default function ProfileScreen() {
  return (
    <ScreenContainer>
      <Text className="pt-2 text-2xl font-extrabold text-ink">Profile & Kitchen</Text>
      <BentoCard
        tone="default"
        title="Nutrition Targets & Compliance"
        subtitle="BMI, TDEE, family profiles, subscription, and account controls">
        <Text className="text-sm leading-5 text-ink-muted">
          Estimates shown in TadkaBudget are for informational meal planning only and are not
          medical advice.
        </Text>
        <View className="mt-3 flex-row gap-2">
          <Badge label="Offline-First" tone="sage" />
          <Badge label="Play Store Ready" tone="neutral" />
        </View>
      </BentoCard>
    </ScreenContainer>
  );
}
