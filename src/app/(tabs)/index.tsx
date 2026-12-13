import { Flame, IndianRupee, Sparkles, Utensils } from 'lucide-react-native';
import React, { useState } from 'react';
import { Text, View } from 'react-native';

import {
  Badge,
  BentoCard,
  CuteButton,
  ProgressPill,
  ScreenContainer,
  TapChip,
} from '@/components/ui';
import { Palette } from '@/constants/theme';

const PREVIEW_STAPLES = [
  { id: 'toor-dal', label: 'Toor Dal', emoji: '🫘', useSoon: false },
  { id: 'poha', label: 'Poha', emoji: '🍚', useSoon: false },
  { id: 'paneer', label: 'Paneer', emoji: '🧀', useSoon: true },
  { id: 'palak', label: 'Palak', emoji: '🥬', useSoon: true },
  { id: 'atta', label: 'Wheat Atta', emoji: '🌾', useSoon: false },
];

export default function HomeScreen() {
  const [selectedIds, setSelectedIds] = useState<string[]>(['toor-dal', 'poha', 'paneer']);

  const toggleItem = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <ScreenContainer>
      {/* Brand Header */}
      <View className="flex-row items-center justify-between pt-2">
        <View>
          <Text className="text-xs font-bold uppercase tracking-widest text-sage-600">
            Namaste, Kitchen Friend
          </Text>
          <Text className="mt-0.5 text-3xl font-extrabold tracking-tight text-ink">
            TadkaBudget
          </Text>
        </View>
        <Badge
          label="7d Streak"
          tone="turmeric"
          icon={<Flame size={13} color={Palette.accentDark} />}
        />
      </View>

      {/* Hero Bento Card */}
      <BentoCard
        tone="sage"
        elevated
        title="Budget-Locked Indian Rasoi"
        subtitle="Cook nutritious ghar-ka-khana from your pantry first"
        rightSlot={
          <View className="h-11 w-11 items-center justify-center rounded-2xl bg-surface">
            <Utensils size={20} color={Palette.primaryDark} />
          </View>
        }>
        <ProgressPill
          progress={0.62}
          tone="sage"
          labelLeft="Weekly Spend Preview"
          labelRight="₹930 / ₹1,500"
        />
        <View className="mt-4 flex-row gap-2">
          <Badge label="Pressure Cooker Ready" tone="neutral" />
          <Badge label="1,850 kcal" tone="turmeric" />
        </View>
      </BentoCard>

      {/* Bento 2-column summary */}
      <View className="flex-row gap-3">
        <BentoCard tone="turmeric" className="flex-1" title="₹132 / day" subtitle="Avg meal cost">
          <View className="flex-row items-center gap-1.5">
            <IndianRupee size={15} color={Palette.text} />
            <Text className="text-xs font-semibold text-ink-muted">Metro Tier Pricing</Text>
          </View>
        </BentoCard>
        <BentoCard tone="terracotta" className="flex-1" title="68g Protein" subtitle="Dal + Paneer + Curd">
          <View className="flex-row items-center gap-1.5">
            <Sparkles size={15} color={Palette.accentDark} />
            <Text className="text-xs font-semibold text-ink-muted">Pantry-first AI</Text>
          </View>
        </BentoCard>
      </View>

      {/* Interactive Tap Chip Preview */}
      <BentoCard
        title="Quick Pantry Preview"
        subtitle="Tap ingredients you already have in your dabba">
        <View className="flex-row flex-wrap gap-2">
          {PREVIEW_STAPLES.map((item) => (
            <TapChip
              key={item.id}
              label={item.label}
              emoji={item.emoji}
              useSoon={item.useSoon}
              selected={selectedIds.includes(item.id)}
              onPress={() => toggleItem(item.id)}
            />
          ))}
        </View>
        <View className="mt-4">
          <CuteButton
            label={`Build Plan with ${selectedIds.length} Pantry Items`}
            variant="primary"
            fullWidth
            onPress={() => {}}
          />
        </View>
      </BentoCard>
    </ScreenContainer>
  );
}
