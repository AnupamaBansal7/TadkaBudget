import { useRouter } from 'expo-router';
import { Crown, Eye, EyeOff, Lock, Share2, ShoppingBag, Sparkles } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Share, Text, View } from 'react-native';

import { AnimatedCheckButton } from '@/components/meals/AnimatedCheckButton';
import {
  Badge,
  BentoCard,
  CuteButton,
  ProgressPill,
  ScreenContainer,
  TapChip,
} from '@/components/ui';
import { Palette } from '@/constants/theme';
import { useMealPlanStore } from '@/store/useMealPlanStore';
import { useSubscriptionStore } from '@/store/useSubscriptionStore';
import { GroceryAisle, GroceryItem } from '@/types/mealPlan';

const AISLE_ORDER: GroceryAisle[] = [
  'Veggies',
  'Dairy & Protein',
  'Grains & Pulses',
  'Spices & Oils',
];

function buildWhatsAppListText(items: GroceryItem[], totalInr: number): string {
  const toBuy = items.filter((item) => !item.checked && !item.deductedFromPantry);
  const target = toBuy.length > 0 ? toBuy : items.filter((i) => !i.deductedFromPantry);

  const lines = ['🛒 *TadkaBudget Kirana List*', ''];
  for (const aisle of AISLE_ORDER) {
    const aisleItems = target.filter((item) => item.category === aisle);
    if (aisleItems.length === 0) continue;
    lines.push(`*${aisle}*`);
    for (const item of aisleItems) {
      lines.push(`• ${item.name} — ${item.quantity} (~₹${item.estimatedCostInr})`);
    }
    lines.push('');
  }
  lines.push(`Estimated Total: ₹${totalInr.toLocaleString('en-IN')}`);
  return lines.join('\n');
}

export default function GroceryScreen() {
  const router = useRouter();
  const isPro = useSubscriptionStore((s) => s.isPro);
  const groceryList = useMealPlanStore((s) => s.groceryList);
  const isGenerating = useMealPlanStore((s) => s.isGenerating);
  const generatePlan = useMealPlanStore((s) => s.generatePlan);
  const toggleGroceryItem = useMealPlanStore((s) => s.toggleGroceryItem);

  const [hideChecked, setHideChecked] = useState(false);

  const groupedAisles = useMemo(() => {
    if (!groceryList) return [];
    return AISLE_ORDER.map((aisle) => {
      const items = groceryList.items.filter((item) => {
        if (item.category !== aisle) return false;
        if (hideChecked && item.checked) return false;
        return true;
      });
      return { aisle, items };
    }).filter((group) => group.items.length > 0);
  }, [groceryList, hideChecked]);

  const handleShareList = async () => {
    if (!groceryList) return;
    await Share.share({
      message: buildWhatsAppListText(
        groceryList.items,
        groceryList.totalEstimatedInr,
      ),
    });
  };

  if (!groceryList) {
    return (
      <ScreenContainer>
        <Text className="pt-2 text-2xl font-extrabold text-ink">
          Smart Kirana List
        </Text>
        <BentoCard
          tone="turmeric"
          title="No grocery list yet"
          subtitle="Generate your meal plan to auto-deduct pantry staples and calculate ₹ spend.">
          <CuteButton
            label="Generate Meal & Kirana List"
            variant="primary"
            fullWidth
            loading={isGenerating}
            onPress={() => void generatePlan()}
          />
        </BentoCard>
      </ScreenContainer>
    );
  }

  const deductedCount = groceryList.items.filter((i) => i.deductedFromPantry).length;
  const toBuyCount = groceryList.items.filter((i) => !i.deductedFromPantry).length;
  const checkedBuyCount = groceryList.items.filter(
    (i) => !i.deductedFromPantry && i.checked,
  ).length;
  const budgetRatio =
    groceryList.budgetInr > 0
      ? groceryList.totalEstimatedInr / groceryList.budgetInr
      : 0;

  return (
    <ScreenContainer>
      <View className="flex-row items-center justify-between pt-2">
        <View>
          <Text className="text-2xl font-extrabold text-ink">Kirana List</Text>
          <Text className="text-xs font-medium text-ink-muted">
            {checkedBuyCount}/{toBuyCount} items ticked to buy
          </Text>
        </View>
        <CuteButton
          label="Share List"
          variant="secondary"
          size="sm"
          leftIcon={<Share2 size={14} color={Palette.text} />}
          onPress={() => void handleShareList()}
        />
      </View>

      {/* Top Budget & Pantry Deduction Summary */}
      <BentoCard
        tone={groceryList.withinBudget ? 'sage' : 'terracotta'}
        elevated
        title={`₹${groceryList.totalEstimatedInr.toLocaleString('en-IN')} Kirana Total`}
        subtitle={`Budget lock: ₹${groceryList.budgetInr.toLocaleString('en-IN')}/week`}
        rightSlot={
          <View className="h-10 w-10 items-center justify-center rounded-2xl bg-surface">
            <ShoppingBag size={18} color={Palette.primaryDark} />
          </View>
        }>
        <ProgressPill
          progress={budgetRatio}
          tone={groceryList.withinBudget ? 'sage' : 'terracotta'}
          labelLeft={groceryList.withinBudget ? 'Under budget' : 'Above target'}
          labelRight={`${Math.round(budgetRatio * 100)}%`}
        />
        <View className="mt-3 flex-row flex-wrap gap-2">
          <Badge
            label={`${deductedCount} Saved from Pantry`}
            tone="sage"
            icon={<Sparkles size={12} color={Palette.primaryDark} />}
          />
          <Badge
            label={`~₹${groceryList.pantrySavingsInr.toLocaleString('en-IN')} saved`}
            tone="turmeric"
          />
        </View>
      </BentoCard>

      {/* Soft Gate for Smart Kirana Grocery Optimizer */}
      {!isPro ? (
        <BentoCard
          tone="turmeric"
          elevated
          title="Unlock Smart Kirana Grocery List"
          subtitle={`${toBuyCount} items to buy • ${deductedCount} deducted from pantry`}
          rightSlot={<Lock size={20} color={Palette.text} />}>
          <Text className="mb-4 text-sm leading-5 text-ink-muted">
            Get your aisle-by-aisle checkable Kirana shopping list with exact Indian
            quantities, ₹ cost breakdown, and 1-tap WhatsApp sharing.
          </Text>
          <CuteButton
            label="Start 3-Day Free Trial (₹99/mo)"
            variant="primary"
            fullWidth
            leftIcon={<Crown size={16} color={Palette.white} />}
            onPress={() => router.push('/paywall')}
          />
        </BentoCard>
      ) : (
        <>
          {/* Filter Row */}
          <View className="flex-row items-center justify-between">
            <TapChip
              label={hideChecked ? 'Showing Unchecked' : 'Hide Checked'}
              selected={hideChecked}
              onPress={() => setHideChecked((prev) => !prev)}
            />
            {hideChecked ? (
              <EyeOff size={16} color={Palette.textMuted} />
            ) : (
              <Eye size={16} color={Palette.textMuted} />
            )}
          </View>

          {/* Aisle-Grouped List */}
          {groupedAisles.length === 0 ? (
            <BentoCard
              tone="cream"
              title="All items checked!"
              subtitle="Toggle 'Showing Unchecked' off to review pantry or ticked items."
            />
          ) : (
            groupedAisles.map((group) => (
              <BentoCard key={group.aisle} title={group.aisle}>
                <View className="gap-3">
                  {group.items.map((item) => (
                    <View
                      key={item.id}
                      className="flex-row items-center gap-3 border-b border-cream-border pb-2.5 last:border-b-0 last:pb-0">
                      <AnimatedCheckButton
                        checked={item.checked}
                        accessibilityLabel={`Toggle ${item.name}`}
                        onToggle={() => toggleGroceryItem(item.id)}
                      />
                      <View className="flex-1">
                        <Text
                          className={`text-sm font-bold ${
                            item.checked ? 'text-ink-muted line-through' : 'text-ink'
                          }`}>
                          {item.name}
                        </Text>
                        <View className="mt-1 flex-row flex-wrap items-center gap-1.5">
                          <Text className="text-xs font-medium text-ink-muted">
                            {item.quantity}
                          </Text>
                          {item.deductedFromPantry && (
                            <Badge label="In Pantry" tone="sage" />
                          )}
                          {item.useSoonPriority && (
                            <Badge label="Use Soon" tone="terracotta" />
                          )}
                        </View>
                      </View>
                      <Text className="text-sm font-extrabold text-ink">
                        {item.deductedFromPantry ? '₹0' : `₹${item.estimatedCostInr}`}
                      </Text>
                    </View>
                  ))}
                </View>
              </BentoCard>
            ))
          )}
        </>
      )}
    </ScreenContainer>
  );
}
