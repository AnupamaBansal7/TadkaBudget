import { useRouter } from 'expo-router';
import {
  CheckCircle2,
  Crown,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react-native';
import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Badge, BentoCard, CuteButton } from '@/components/ui';
import { Palette } from '@/constants/theme';
import { useSubscriptionStore } from '@/store/useSubscriptionStore';

const PRO_BENEFITS = [
  {
    title: 'Full Weekly & Monthly Budget Plans',
    subtitle: 'Unlock Days 2–7 and full 30-day Indian meal plans locked to your ₹ budget.',
  },
  {
    title: 'Smart Kirana Grocery Optimizer',
    subtitle: 'Auto-deduct pantry staples, track aisle costs, and share WhatsApp lists.',
  },
  {
    title: 'Family Mode Portion Scaling',
    subtitle: 'Shared base sabzi/dal with per-person roti, katori & protein add-ons.',
  },
  {
    title: 'Unlimited 1-Tap Meal Swaps',
    subtitle: 'Swap dishes anytime for equal-macro, equal-budget alternatives.',
  },
];

export default function PaywallModalScreen() {
  const router = useRouter();
  const isPro = useSubscriptionStore((s) => s.isPro);
  const isLoading = useSubscriptionStore((s) => s.isLoading);
  const subscriptionMode = useSubscriptionStore((s) => s.subscriptionMode);
  const error = useSubscriptionStore((s) => s.error);
  const purchaseMonthly = useSubscriptionStore((s) => s.purchaseMonthly);
  const restorePurchases = useSubscriptionStore((s) => s.restorePurchases);

  const handleStartTrial = async () => {
    const unlocked = await purchaseMonthly();
    if (unlocked) {
      router.back();
    }
  };

  const handleRestore = async () => {
    const unlocked = await restorePurchases();
    if (unlocked) {
      router.back();
    }
  };

  return (
    <SafeAreaView edges={['top', 'bottom', 'left', 'right']} className="flex-1 bg-cream">
      {/* Header */}
      <View className="flex-row items-center justify-between px-5 py-3">
        <Badge
          label="TadkaBudget Pro"
          tone="turmeric"
          icon={<Crown size={13} color={Palette.text} />}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close paywall"
          onPress={() => router.back()}
          className="h-9 w-9 items-center justify-center rounded-full border border-cream-border bg-surface">
          <X size={18} color={Palette.text} />
        </Pressable>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerClassName="gap-4 px-5 pb-8"
        showsVerticalScrollIndicator={false}>
        {/* Hero */}
        <BentoCard tone="sage" elevated>
          <View className="items-center py-2">
            <View className="mb-3 h-14 w-14 items-center justify-center rounded-3xl bg-surface">
              <Sparkles size={26} color={Palette.primaryDark} />
            </View>
            <Text className="text-center text-2xl font-extrabold tracking-tight text-ink">
              Cook Smarter. Spend Less.
            </Text>
            <Text className="mt-1.5 text-center text-sm leading-5 text-ink-muted">
              Save up to ₹1,200/month on groceries by planning ghar-ka-khana from your
              pantry first.
            </Text>
          </View>
        </BentoCard>

        {/* Value List */}
        <BentoCard title="Everything in TadkaBudget Pro">
          <View className="gap-3">
            {PRO_BENEFITS.map((benefit) => (
              <View key={benefit.title} className="flex-row items-start gap-2.5">
                <View className="pt-0.5">
                  <CheckCircle2 size={18} color={Palette.primaryDark} />
                </View>
                <View className="flex-1">
                  <Text className="text-sm font-bold text-ink">{benefit.title}</Text>
                  <Text className="mt-0.5 text-xs leading-4 text-ink-muted">
                    {benefit.subtitle}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </BentoCard>

        {/* Transparent Pricing Card */}
        <BentoCard
          tone="turmeric"
          title="Simple, Transparent India Pricing"
          rightSlot={<Badge label="Best Value" tone="sage" />}>
          <Text className="text-lg font-extrabold text-ink">
            3-Day Free Trial, then ₹99/month
          </Text>
          <View className="mt-1.5 flex-row items-center gap-1.5">
            <ShieldCheck size={14} color={Palette.textMuted} />
            <Text className="text-xs font-semibold text-ink-muted">
              Cancel anytime on Google Play • No hidden fees
            </Text>
          </View>
          {subscriptionMode === 'mock' && (
            <Text className="mt-2 text-[11px] font-semibold text-ink-muted">
              Local testing mode active (no Play Store charge in Expo Go).
            </Text>
          )}
        </BentoCard>

        {error && (
          <BentoCard tone="terracotta">
            <Text className="text-xs font-semibold text-terracotta-600">{error}</Text>
          </BentoCard>
        )}

        {/* CTAs */}
        <View className="gap-2.5">
          <CuteButton
            label={isPro ? 'Pro Already Active' : 'Start Free Trial'}
            variant="primary"
            size="lg"
            fullWidth
            loading={isLoading}
            disabled={isPro}
            onPress={() => void handleStartTrial()}
          />
          <CuteButton
            label="Restore Purchases"
            variant="outline"
            size="md"
            fullWidth
            disabled={isLoading}
            leftIcon={<RotateCcw size={15} color={Palette.text} />}
            onPress={() => void handleRestore()}
          />
        </View>

        {/* Footer Legal Links */}
        <View className="mt-1 flex-row items-center justify-center gap-4">
          <Pressable
            accessibilityRole="link"
            onPress={() => router.push('/legal/privacy')}>
            <Text className="text-xs font-bold text-ink-muted underline">
              Privacy Policy
            </Text>
          </Pressable>
          <Text className="text-xs text-ink-subtle">•</Text>
          <Pressable
            accessibilityRole="link"
            onPress={() => router.push('/legal/terms')}>
            <Text className="text-xs font-bold text-ink-muted underline">
              Terms of Service
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
