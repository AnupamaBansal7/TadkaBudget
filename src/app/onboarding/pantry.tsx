import { useRouter } from 'expo-router';
import { Clock, Search, X } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { OnboardingStepShell } from '@/components/onboarding/OnboardingStepShell';
import { Badge, BentoCard, TapChip } from '@/components/ui';
import { Palette } from '@/constants/theme';
import {
  INDIAN_STAPLES,
  STAPLE_CATEGORY_LABELS,
  StapleCategory,
} from '@/data/indianStaples';
import { useOnboardingStore } from '@/store/useOnboardingStore';

const CATEGORY_TABS: { id: 'all' | StapleCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'pulses_dals', label: 'Dals & Pulses' },
  { id: 'grains_millets', label: 'Grains & Millets' },
  { id: 'proteins', label: 'Proteins' },
  { id: 'vegetables', label: 'Veggies' },
  { id: 'spices_oils', label: 'Spices & Oils' },
];

export default function OnboardingPantryStep() {
  const router = useRouter();
  const dietType = useOnboardingStore((s) => s.dietType);
  const pantryItems = useOnboardingStore((s) => s.pantryItems);
  const togglePantryItem = useOnboardingStore((s) => s.togglePantryItem);
  const togglePantryUseSoon = useOnboardingStore((s) => s.togglePantryUseSoon);

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | StapleCategory>('all');

  const filteredStaples = useMemo(() => {
    const q = query.trim().toLowerCase();
    return INDIAN_STAPLES.filter((item) => {
      if (!item.dietTags.includes(dietType)) return false;
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      if (q && !item.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [dietType, selectedCategory, query]);

  const groupedStaples = useMemo(() => {
    const categories: StapleCategory[] =
      selectedCategory === 'all'
        ? ['pulses_dals', 'grains_millets', 'proteins', 'vegetables', 'spices_oils']
        : [selectedCategory];

    return categories
      .map((cat) => ({
        category: cat,
        label: STAPLE_CATEGORY_LABELS[cat],
        items: filteredStaples.filter((item) => item.category === cat),
      }))
      .filter((group) => group.items.length > 0);
  }, [filteredStaples, selectedCategory]);

  const inStockList = Object.entries(pantryItems).filter(([, entry]) => entry.inStock);
  const useSoonCount = inStockList.filter(([, entry]) => entry.useSoon).length;

  const perishableInStock = useMemo(
    () =>
      INDIAN_STAPLES.filter(
        (item) => item.isPerishable && pantryItems[item.id]?.inStock,
      ),
    [pantryItems],
  );

  return (
    <OnboardingStepShell
      step={3}
      title="What is in your pantry?"
      subtitle="Tap staples you already own so we deduct them from your kirana bill."
      onNext={() => router.push('/onboarding/household')}>
      {/* Live Counter + Search */}
      <BentoCard tone="sage">
        <View className="mb-3 flex-row flex-wrap items-center justify-between gap-2">
          <Badge label={`${inStockList.length} in pantry`} tone="sage" />
          <Badge label={`${useSoonCount} use soon`} tone="terracotta" />
        </View>

        <View className="flex-row items-center gap-2 rounded-2xl border border-sage-200 bg-surface px-3.5 py-2.5">
          <Search size={17} color={Palette.textMuted} />
          <TextInput
            accessibilityLabel="Search Indian pantry items"
            value={query}
            onChangeText={setQuery}
            placeholder="Search dal, atta, paneer, palak..."
            placeholderTextColor={Palette.textSubtle}
            className="flex-1 text-sm font-medium text-ink"
          />
          {query.length > 0 && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              onPress={() => setQuery('')}>
              <X size={16} color={Palette.textMuted} />
            </Pressable>
          )}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="mt-3 gap-2">
          {CATEGORY_TABS.map((tab) => (
            <TapChip
              key={tab.id}
              label={tab.label}
              selected={selectedCategory === tab.id}
              onPress={() => setSelectedCategory(tab.id)}
            />
          ))}
        </ScrollView>
      </BentoCard>

      {/* Perishable Use-Soon Quick Bar */}
      {perishableInStock.length > 0 && (
        <BentoCard
          tone="terracotta"
          title="Perishables in Stock — Mark 'Use Soon'"
          subtitle="Tap any perishable to prioritize it in Day 1–2 meals">
          <View className="flex-row flex-wrap gap-2">
            {perishableInStock.map((item) => {
              const isSoon = pantryItems[item.id]?.useSoon ?? false;
              return (
                <TapChip
                  key={`soon-${item.id}`}
                  label={item.name.split(' (')[0]}
                  emoji={item.emoji}
                  tone="terracotta"
                  useSoon={isSoon}
                  selected={isSoon}
                  onPress={() => togglePantryUseSoon(item.id)}
                />
              );
            })}
          </View>
        </BentoCard>
      )}

      {/* Categorized Pantry Chips */}
      {groupedStaples.length === 0 ? (
        <BentoCard title="No staples matched" subtitle="Try clearing your search or category filter." />
      ) : (
        groupedStaples.map((group) => (
          <BentoCard key={group.category} title={group.label}>
            <View className="flex-row flex-wrap gap-2">
              {group.items.map((item) => {
                const entry = pantryItems[item.id];
                const inStock = entry?.inStock ?? false;
                const useSoon = entry?.useSoon ?? false;
                return (
                  <View key={item.id} className="flex-row items-center gap-1">
                    <TapChip
                      label={item.name.split(' (')[0]}
                      emoji={item.emoji}
                      selected={inStock}
                      useSoon={useSoon}
                      onPress={() => togglePantryItem(item.id)}
                    />
                    {item.isPerishable && inStock && (
                      <Pressable
                        accessibilityRole="switch"
                        accessibilityState={{ checked: useSoon }}
                        accessibilityLabel={`Mark ${item.name} as use soon`}
                        onPress={() => togglePantryUseSoon(item.id)}
                        className={`flex-row items-center gap-1 rounded-full border px-2 py-1.5 ${
                          useSoon
                            ? 'border-terracotta-500 bg-terracotta-100'
                            : 'border-cream-border bg-cream-soft'
                        }`}>
                        <Clock
                          size={11}
                          color={useSoon ? Palette.accentDark : Palette.textMuted}
                        />
                        <Text
                          className={`text-[11px] font-bold ${
                            useSoon ? 'text-terracotta-600' : 'text-ink-muted'
                          }`}>
                          Use Soon
                        </Text>
                      </Pressable>
                    )}
                  </View>
                );
              })}
            </View>
          </BentoCard>
        ))
      )}
    </OnboardingStepShell>
  );
}
