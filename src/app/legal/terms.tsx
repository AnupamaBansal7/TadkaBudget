import { useRouter } from 'expo-router';
import { ArrowLeft, FileText } from 'lucide-react-native';
import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BentoCard } from '@/components/ui';
import { Palette } from '@/constants/theme';

export default function TermsOfServiceScreen() {
  const router = useRouter();

  return (
    <SafeAreaView edges={['top', 'bottom', 'left', 'right']} className="flex-1 bg-cream">
      <View className="flex-row items-center gap-3 border-b border-cream-border px-5 py-3">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => router.back()}
          className="h-9 w-9 items-center justify-center rounded-full border border-cream-border bg-surface">
          <ArrowLeft size={18} color={Palette.text} />
        </Pressable>
        <Text className="text-lg font-extrabold text-ink">Terms of Service</Text>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerClassName="gap-4 px-5 py-4 pb-10"
        showsVerticalScrollIndicator={false}>
        <BentoCard
          tone="cream"
          title="TadkaBudget Terms"
          rightSlot={<FileText size={20} color={Palette.text} />}>
          <Text className="text-sm leading-5 text-ink-muted">
            By using TadkaBudget, you agree to the following terms regarding meal estimates,
            subscriptions, and acceptable use.
          </Text>
        </BentoCard>

        <BentoCard title="1. Informational Nutrition Estimates Only">
          <Text className="text-sm leading-5 text-ink-muted">
            Nutritional values, calorie targets, grocery ₹ estimates, and BMI calculations
            are informational estimates only and are not medical advice. Always consult a
            qualified doctor or registered dietitian for medical or therapeutic diets.
          </Text>
        </BentoCard>

        <BentoCard title="2. TadkaBudget Pro Subscription (₹99/month)">
          <Text className="text-sm leading-5 text-ink-muted">
            TadkaBudget Pro offers a 3-day free trial followed by an auto-renewing
            ₹99/month subscription billed through your Google Play account. You may cancel
            anytime in Google Play Store → Subscriptions at least 24 hours before renewal.
          </Text>
        </BentoCard>

        <BentoCard title="3. Free Features & Availability">
          <Text className="text-sm leading-5 text-ink-muted">
            Onboarding, nutrition summary, and Day 1 meal previews remain available without
            purchase. Grocery prices vary by local mandi, kirana store, and season.
          </Text>
        </BentoCard>
      </ScrollView>
    </SafeAreaView>
  );
}
