import { AlertTriangle, RotateCcw } from 'lucide-react-native';
import React from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BentoCard } from './BentoCard';
import { CuteButton } from './CuteButton';

import { Palette } from '@/constants/theme';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  onReset?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string | null;
}

/**
 * Global pastel ErrorBoundary so unexpected UI exceptions never crash with a blank screen.
 */
export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected kitchen hiccup occurred.',
    };
  }

  override componentDidCatch(_error: Error): void {
    // Intentionally silent in production to avoid leaking stack/PII logs
  }

  handleRestart = () => {
    this.setState({ hasError: false, errorMessage: null });
    this.props.onReset?.();
  };

  override render() {
    if (this.state.hasError) {
      return (
        <SafeAreaView className="flex-1 justify-center bg-cream px-5">
          <BentoCard
            tone="terracotta"
            elevated
            title="Kitchen Hiccup"
            subtitle="Something unexpected happened, but your saved pantry & streaks are safe."
            rightSlot={
              <View className="h-10 w-10 items-center justify-center rounded-2xl bg-surface">
                <AlertTriangle size={20} color={Palette.accentDark} />
              </View>
            }>
            {this.state.errorMessage && (
              <Text className="mb-4 rounded-2xl bg-surface p-3 text-xs font-medium text-ink-muted">
                {this.state.errorMessage}
              </Text>
            )}
            <CuteButton
              label="Restart App"
              accessibilityLabel="Restart App"
              variant="primary"
              size="lg"
              fullWidth
              leftIcon={<RotateCcw size={16} color={Palette.white} />}
              onPress={this.handleRestart}
            />
          </BentoCard>
        </SafeAreaView>
      );
    }

    return this.props.children;
  }
}
