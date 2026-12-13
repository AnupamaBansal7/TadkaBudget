import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export interface ScreenContainerProps {
  children: React.ReactNode;
  scroll?: boolean;
  padded?: boolean;
  className?: string;
}

/**
 * Standard warm-cream SafeArea screen wrapper used across all TadkaBudget routes.
 */
export function ScreenContainer({
  children,
  scroll = true,
  padded = true,
  className = '',
}: ScreenContainerProps) {
  const paddingClass = padded ? 'px-5 pt-3 pb-10' : '';

  return (
    <SafeAreaView edges={['top', 'left', 'right']} className={`flex-1 bg-cream ${className}`}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1">
        {scroll ? (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerClassName={`gap-4 ${paddingClass}`}
            keyboardShouldPersistTaps="handled">
            {children}
          </ScrollView>
        ) : (
          <View className={`flex-1 ${paddingClass}`}>{children}</View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
