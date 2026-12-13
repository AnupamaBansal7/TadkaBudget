import { useRouter } from 'expo-router';
import { ArrowLeft, ArrowRight } from 'lucide-react-native';
import React from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CuteButton, ProgressPill } from '@/components/ui';
import { Palette } from '@/constants/theme';

export interface OnboardingStepShellProps {
  step: number;
  totalSteps?: number;
  title: string;
  subtitle: string;
  nextLabel?: string;
  onNext: () => void;
  nextDisabled?: boolean;
  showBack?: boolean;
  children: React.ReactNode;
}

/**
 * Shared warm-cream onboarding scaffold with progress bar, header, and sticky CTA.
 */
export function OnboardingStepShell({
  step,
  totalSteps = 5,
  title,
  subtitle,
  nextLabel = 'Continue',
  onNext,
  nextDisabled = false,
  showBack = true,
  children,
}: OnboardingStepShellProps) {
  const router = useRouter();

  return (
    <SafeAreaView edges={['top', 'bottom', 'left', 'right']} className="flex-1 bg-cream">
      <View className="px-5 pt-2 pb-3">
        <View className="mb-3 flex-row items-center justify-between gap-3">
          {showBack && step > 1 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Go back"
              onPress={() => router.back()}
              className="h-10 w-10 items-center justify-center rounded-2xl border border-cream-border bg-surface">
              <ArrowLeft size={18} color={Palette.text} />
            </Pressable>
          ) : (
            <View className="h-10 w-10" />
          )}

          <View className="flex-1">
            <ProgressPill
              progress={step / totalSteps}
              tone="sage"
              height="sm"
              labelLeft="Rasoi Setup"
              labelRight={`Step ${step} of ${totalSteps}`}
            />
          </View>
        </View>

        <Text className="text-2xl font-extrabold tracking-tight text-ink">{title}</Text>
        <Text className="mt-1 text-sm leading-5 text-ink-muted">{subtitle}</Text>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1">
        <ScrollView
          className="flex-1"
          contentContainerClassName="gap-4 px-5 pb-8"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>

        <View className="border-t border-cream-border bg-cream px-5 py-3">
          <CuteButton
            label={nextLabel}
            variant="primary"
            size="lg"
            fullWidth
            disabled={nextDisabled}
            onPress={onNext}
            rightIcon={<ArrowRight size={18} color={Palette.white} />}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
