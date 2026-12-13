import { useRouter } from 'expo-router';
import { Plus, Trash2, Users } from 'lucide-react-native';
import React from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { OnboardingStepShell } from '@/components/onboarding/OnboardingStepShell';
import { Badge, BentoCard, CuteButton, TapChip } from '@/components/ui';
import {
  ACTIVITY_OPTIONS,
  GENDER_OPTIONS,
  GOAL_OPTIONS,
} from '@/constants/kitchenOptions';
import { Palette } from '@/constants/theme';
import { HouseholdMode, useOnboardingStore } from '@/store/useOnboardingStore';

export default function OnboardingHouseholdStep() {
  const router = useRouter();
  const mode = useOnboardingStore((s) => s.mode);
  const members = useOnboardingStore((s) => s.members);
  const setMode = useOnboardingStore((s) => s.setMode);
  const addMember = useOnboardingStore((s) => s.addMember);
  const updateMember = useOnboardingStore((s) => s.updateMember);
  const removeMember = useOnboardingStore((s) => s.removeMember);

  const handleNumberPatch = (
    id: string,
    field: 'age' | 'heightCm' | 'weightKg',
    raw: string,
  ) => {
    const cleaned = raw.replace(/[^0-9.]/g, '');
    const parsed = Number(cleaned);
    if (Number.isFinite(parsed) && parsed > 0) {
      updateMember(id, { [field]: parsed });
    }
  };

  return (
    <OnboardingStepShell
      step={4}
      title="Who are we cooking for?"
      subtitle="Calculate daily calorie & macro targets for yourself or your whole family."
      nextLabel="Calculate My Plan"
      onNext={() => router.push('/onboarding/summary')}>
      {/* Individual vs Family Toggle */}
      <BentoCard title="Household Mode">
        <View className="flex-row gap-3">
          {(
            [
              {
                id: 'individual',
                label: 'Just Me',
                hint: 'Solo portions & budget',
              },
              {
                id: 'family',
                label: 'Family Mode',
                hint: 'Shared base + katori sizes',
              },
            ] as { id: HouseholdMode; label: string; hint: string }[]
          ).map((option) => {
            const active = mode === option.id;
            return (
              <BentoCard
                key={option.id}
                tone={active ? 'sage' : 'default'}
                onPress={() => setMode(option.id)}
                className="flex-1 p-4">
                <Text className="text-base font-extrabold text-ink">{option.label}</Text>
                <Text className="mt-1 text-xs text-ink-muted">{option.hint}</Text>
              </BentoCard>
            );
          })}
        </View>
      </BentoCard>

      {/* Member Cards */}
      {members.map((member, index) => (
        <BentoCard
          key={member.id}
          title={mode === 'family' ? `Member ${index + 1}` : 'Your Nutrition Profile'}
          subtitle={`BMI ${member.targets.bmi} (${member.targets.bmiCategory}) • ${member.targets.dailyCalories} kcal/day`}
          rightSlot={
            mode === 'family' && members.length > 1 ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Remove ${member.name}`}
                onPress={() => removeMember(member.id)}
                className="h-9 w-9 items-center justify-center rounded-2xl bg-terracotta-50">
                <Trash2 size={16} color={Palette.accentDark} />
              </Pressable>
            ) : (
              <Badge label={`${member.targets.dailyProteinG}g protein`} tone="turmeric" />
            )
          }>
          {/* Name */}
          <Text className="mb-1.5 text-xs font-bold text-ink-muted">Name</Text>
          <TextInput
            accessibilityLabel="Member name"
            defaultValue={member.name}
            onEndEditing={(e) => updateMember(member.id, { name: e.nativeEvent.text })}
            placeholder="e.g., Ananya"
            placeholderTextColor={Palette.textSubtle}
            className="mb-3 rounded-2xl border border-cream-border bg-cream px-3.5 py-2.5 text-sm font-semibold text-ink"
          />

          {/* Numeric Measurements */}
          <View className="mb-3 flex-row gap-2.5">
            <View className="flex-1">
              <Text className="mb-1 text-xs font-bold text-ink-muted">Age (yrs)</Text>
              <TextInput
                accessibilityLabel="Age in years"
                keyboardType="number-pad"
                defaultValue={String(member.age)}
                onChangeText={(text) => handleNumberPatch(member.id, 'age', text)}
                className="rounded-2xl border border-cream-border bg-cream px-3 py-2 text-sm font-bold text-ink"
              />
            </View>
            <View className="flex-1">
              <Text className="mb-1 text-xs font-bold text-ink-muted">Height (cm)</Text>
              <TextInput
                accessibilityLabel="Height in cm"
                keyboardType="decimal-pad"
                defaultValue={String(member.heightCm)}
                onChangeText={(text) => handleNumberPatch(member.id, 'heightCm', text)}
                className="rounded-2xl border border-cream-border bg-cream px-3 py-2 text-sm font-bold text-ink"
              />
            </View>
            <View className="flex-1">
              <Text className="mb-1 text-xs font-bold text-ink-muted">Weight (kg)</Text>
              <TextInput
                accessibilityLabel="Weight in kg"
                keyboardType="decimal-pad"
                defaultValue={String(member.weightKg)}
                onChangeText={(text) => handleNumberPatch(member.id, 'weightKg', text)}
                className="rounded-2xl border border-cream-border bg-cream px-3 py-2 text-sm font-bold text-ink"
              />
            </View>
          </View>

          {/* Gender */}
          <Text className="mb-1.5 text-xs font-bold text-ink-muted">Gender</Text>
          <View className="mb-3 flex-row flex-wrap gap-2">
            {GENDER_OPTIONS.map((g) => (
              <TapChip
                key={g.id}
                label={g.label}
                emoji={g.emoji}
                selected={member.gender === g.id}
                onPress={() => updateMember(member.id, { gender: g.id })}
              />
            ))}
          </View>

          {/* Activity Level */}
          <Text className="mb-1.5 text-xs font-bold text-ink-muted">Activity Level</Text>
          <View className="mb-3 flex-row flex-wrap gap-2">
            {ACTIVITY_OPTIONS.map((act) => (
              <TapChip
                key={act.id}
                label={act.label}
                emoji={act.emoji}
                tone="turmeric"
                selected={member.activityLevel === act.id}
                onPress={() => updateMember(member.id, { activityLevel: act.id })}
              />
            ))}
          </View>

          {/* Goal */}
          <Text className="mb-1.5 text-xs font-bold text-ink-muted">Goal</Text>
          <View className="flex-row flex-wrap gap-2">
            {GOAL_OPTIONS.map((goal) => (
              <TapChip
                key={goal.id}
                label={goal.label}
                emoji={goal.emoji}
                tone="terracotta"
                selected={member.goal === goal.id}
                onPress={() => updateMember(member.id, { goal: goal.id })}
              />
            ))}
          </View>
        </BentoCard>
      ))}

      {mode === 'family' && (
        <CuteButton
          label="Add Family Member"
          variant="secondary"
          fullWidth
          leftIcon={<Plus size={18} color={Palette.text} />}
          rightIcon={<Users size={16} color={Palette.text} />}
          onPress={() => addMember()}
        />
      )}
    </OnboardingStepShell>
  );
}
