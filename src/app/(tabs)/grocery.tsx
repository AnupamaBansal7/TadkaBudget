import React from 'react';
import { Text } from 'react-native';

import { BentoCard, ScreenContainer } from '@/components/ui';

export default function GroceryScreen() {
  return (
    <ScreenContainer>
      <Text className="pt-2 text-2xl font-extrabold text-ink">Smart Kirana List</Text>
      <BentoCard
        tone="turmeric"
        title="Budget-Locked Shopping"
        subtitle="Auto-deducted grocery items & ₹ estimates arrive in Phases 4–5.">
        <Text className="text-sm leading-5 text-ink-muted">
          Your weekly kirana list subtracts pantry staples automatically and keeps total spend
          under your chosen ₹ limit.
        </Text>
      </BentoCard>
    </ScreenContainer>
  );
}
