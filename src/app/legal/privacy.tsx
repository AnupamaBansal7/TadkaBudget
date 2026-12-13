import { useRouter } from 'expo-router';
import { ArrowLeft, ShieldCheck } from 'lucide-react-native';
import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BentoCard } from '@/components/ui';
import { Palette } from '@/constants/theme';

export default function PrivacyPolicyScreen() {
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
        <Text className="text-lg font-extrabold text-ink">Privacy Policy</Text>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerClassName="gap-4 px-5 py-4 pb-10"
        showsVerticalScrollIndicator={false}>
        <BentoCard
          tone="sage"
          title="Your Kitchen Data Stays Yours"
          rightSlot={<ShieldCheck size={20} color={Palette.primaryDark} />}>
          <Text className="text-sm leading-5 text-ink-muted">
            TadkaBudget collects only the information needed to build your budget-locked
            Indian meal plans and Kirana grocery lists.
          </Text>
        </BentoCard>

        <BentoCard title="1. Health & Nutrition Measurements">
          <Text className="text-sm leading-5 text-ink-muted">
            Age, gender, height, weight, activity level, and fitness goals are used solely
            to calculate estimated BMI, BMR, TDEE, and daily macro targets. We never sell or
            share health metrics with advertisers.
          </Text>
        </BentoCard>

        <BentoCard title="2. Offline-First Storage & AI Processing">
          <Text className="text-sm leading-5 text-ink-muted">
            Your pantry inventory, meal checklists, and streaks are stored locally on your
            device using encrypted app storage. When AI meal generation is enabled, only
            non-identifying dietary constraints, appliances, and macro targets are sent to
            our secure Supabase Edge Function.
          </Text>
        </BentoCard>

        <BentoCard title="3. Subscriptions & Billing">
          <Text className="text-sm leading-5 text-ink-muted">
            Pro subscriptions are processed securely by Google Play via RevenueCat.
            TadkaBudget does not store your card or UPI credentials.
          </Text>
        </BentoCard>

        <BentoCard title="4. Account & Data Deletion">
          <Text className="text-sm leading-5 text-ink-muted">
            You can permanently erase all profile data, family member records, meal plans,
            streaks, and local storage at any time from Profile → Delete Account & All
            Data.
          </Text>
        </BentoCard>
      </ScrollView>
    </SafeAreaView>
  );
}
