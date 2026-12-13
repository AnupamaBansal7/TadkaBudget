import { useRouter } from 'expo-router';
import {
  Crown,
  FileText,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from 'lucide-react-native';
import React from 'react';
import { Alert, Pressable, Switch, Text, View } from 'react-native';

import { Badge, BentoCard, CuteButton, ScreenContainer } from '@/components/ui';
import { CITY_TIER_OPTIONS, DIET_OPTIONS } from '@/constants/kitchenOptions';
import { Palette } from '@/constants/theme';
import { useOnboardingStore } from '@/store/useOnboardingStore';
import { useSubscriptionStore } from '@/store/useSubscriptionStore';
import { wipeAllUserData } from '@/utils/accountDeletion';

export default function ProfileScreen() {
  const router = useRouter();
  const planDuration = useOnboardingStore((s) => s.planDuration);
  const budgetInr = useOnboardingStore((s) => s.budgetInr);
  const cityTier = useOnboardingStore((s) => s.cityTier);
  const dietType = useOnboardingStore((s) => s.dietType);
  const appliances = useOnboardingStore((s) => s.appliances);
  const pantryItems = useOnboardingStore((s) => s.pantryItems);
  const mode = useOnboardingStore((s) => s.mode);
  const members = useOnboardingStore((s) => s.members);
  const redoOnboarding = useOnboardingStore((s) => s.redoOnboarding);

  const isPro = useSubscriptionStore((s) => s.isPro);
  const activePlanLabel = useSubscriptionStore((s) => s.activePlanLabel);
  const subscriptionMode = useSubscriptionStore((s) => s.subscriptionMode);
  const toggleMockPro = useSubscriptionStore((s) => s.toggleMockPro);

  const cityLabel = CITY_TIER_OPTIONS.find((c) => c.id === cityTier)?.label ?? 'Metro';
  const dietLabel = DIET_OPTIONS.find((d) => d.id === dietType)?.label ?? 'Pure Veg';
  const pantryCount = Object.values(pantryItems).filter((item) => item.inStock).length;

  const handleRedoOnboarding = () => {
    redoOnboarding();
    router.replace('/onboarding');
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account & All Data?',
      'This will erase your kitchen profile, family members, pantry items, meal plans, and streak history from this device.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Continue',
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Confirm Permanent Deletion',
              'Are you completely sure? This action cannot be undone.',
              [
                { text: 'Keep My Data', style: 'cancel' },
                {
                  text: 'Delete Everything',
                  style: 'destructive',
                  onPress: () => {
                    void wipeAllUserData().then(() => {
                      router.replace('/onboarding');
                    });
                  },
                },
              ],
            );
          },
        },
      ],
    );
  };

  return (
    <ScreenContainer>
      <Text className="pt-2 text-2xl font-extrabold text-ink">Profile & Kitchen</Text>

      {/* Subscription Card */}
      <BentoCard
        tone={isPro ? 'turmeric' : 'default'}
        title={activePlanLabel}
        subtitle={
          isPro
            ? 'Full weekly plans & smart Kirana optimizer unlocked'
            : 'Day 1 free • Upgrade for ₹99/mo with 3-day free trial'
        }
        rightSlot={
          <Badge
            label={isPro ? 'PRO' : 'FREE'}
            tone={isPro ? 'sage' : 'neutral'}
            icon={<Crown size={12} color={isPro ? Palette.primaryDark : Palette.textMuted} />}
          />
        }>
        {!isPro && (
          <CuteButton
            label="Unlock Pro — 3-Day Free Trial"
            variant="primary"
            fullWidth
            onPress={() => router.push('/paywall')}
          />
        )}

        {(subscriptionMode === 'mock' || __DEV__) && (
          <View className="mt-3 flex-row items-center justify-between rounded-2xl bg-cream-soft px-3.5 py-2.5">
            <View className="flex-1 pr-2">
              <Text className="text-xs font-bold text-ink">
                Local Mock Pro Toggle (Dev)
              </Text>
              <Text className="text-[11px] text-ink-muted">
                Test Pro vs Free paywall states without Play Billing
              </Text>
            </View>
            <Switch
              accessibilityLabel="Toggle mock Pro subscription"
              value={isPro}
              onValueChange={toggleMockPro}
              trackColor={{ false: Palette.borderStrong, true: Palette.primary }}
              thumbColor={Palette.white}
            />
          </View>
        )}
      </BentoCard>

      {/* Kitchen Budget Overview */}
      <BentoCard
        tone="sage"
        title={`₹${budgetInr.toLocaleString('en-IN')} / ${planDuration === 'weekly' ? 'week' : 'month'}`}
        subtitle={`${cityLabel} • ${dietLabel} • ${mode === 'family' ? 'Family Mode' : 'Individual'}`}>
        <View className="flex-row flex-wrap gap-2">
          <Badge label={`${appliances.length} appliances`} tone="neutral" />
          <Badge label={`${pantryCount} pantry items`} tone="turmeric" />
          <Badge
            label={`${members.length} ${members.length === 1 ? 'member' : 'members'}`}
            tone="sage"
          />
        </View>
      </BentoCard>

      {members.map((member) => (
        <BentoCard
          key={member.id}
          title={member.name}
          subtitle={`${member.targets.dailyCalories} kcal • ${member.targets.dailyProteinG}g protein/day`}
          rightSlot={
            <Badge
              label={`BMI ${member.targets.bmi}`}
              tone={member.targets.bmiCategory === 'Healthy' ? 'sage' : 'turmeric'}
            />
          }>
          <Text className="text-xs font-medium text-ink-muted">
            Carbs: {member.targets.dailyCarbsG}g • Fats: {member.targets.dailyFatG}g
          </Text>
        </BentoCard>
      ))}

      {/* Kitchen Actions */}
      <BentoCard
        tone="default"
        title="Kitchen Setup"
        subtitle="Update your budget, appliances, pantry dabba, or household targets anytime.">
        <CuteButton
          label="Redo Onboarding"
          variant="secondary"
          fullWidth
          leftIcon={<RotateCcw size={16} color={Palette.text} />}
          onPress={handleRedoOnboarding}
        />
      </BentoCard>

      {/* Play Store Mandatory Medical Disclaimer */}
      <BentoCard
        tone="cream"
        title="Medical Disclaimer"
        rightSlot={<ShieldAlert size={18} color={Palette.accentDark} />}>
        <Text className="text-xs leading-5 text-ink-muted">
          Nutritional values and BMI are estimates only, not medical advice. Consult a
          doctor or dietitian for medical conditions.
        </Text>
      </BentoCard>

      {/* Legal & Account Deletion */}
      <BentoCard title="Legal & Account Controls">
        <View className="gap-2.5">
          <Pressable
            accessibilityRole="link"
            accessibilityLabel="View Privacy Policy"
            onPress={() => router.push('/legal/privacy')}
            className="flex-row items-center justify-between rounded-2xl bg-cream-soft px-4 py-3">
            <View className="flex-row items-center gap-2.5">
              <ShieldCheck size={16} color={Palette.primaryDark} />
              <Text className="text-sm font-bold text-ink">Privacy Policy</Text>
            </View>
            <Text className="text-xs font-bold text-ink-muted">View</Text>
          </Pressable>

          <Pressable
            accessibilityRole="link"
            accessibilityLabel="View Terms of Service"
            onPress={() => router.push('/legal/terms')}
            className="flex-row items-center justify-between rounded-2xl bg-cream-soft px-4 py-3">
            <View className="flex-row items-center gap-2.5">
              <FileText size={16} color={Palette.text} />
              <Text className="text-sm font-bold text-ink">Terms of Service</Text>
            </View>
            <Text className="text-xs font-bold text-ink-muted">View</Text>
          </Pressable>

          <CuteButton
            label="Delete Account & All Data"
            variant="accent"
            fullWidth
            leftIcon={<Trash2 size={16} color={Palette.white} />}
            onPress={handleDeleteAccount}
          />
        </View>
      </BentoCard>
    </ScreenContainer>
  );
}
