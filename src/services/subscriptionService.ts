import Constants from 'expo-constants';
import { Platform } from 'react-native';

export type SubscriptionMode = 'revenuecat' | 'mock';

export interface SubscriptionCheckResult {
  isPro: boolean;
  planLabel: string;
  mode: SubscriptionMode;
  cancelled?: boolean;
}

const PRO_ENTITLEMENT_ID = 'pro';
const PRO_PLAN_LABEL = 'TadkaBudget Pro (₹99/mo)';
const FREE_PLAN_LABEL = 'Free Plan';

let isConfigured = false;

function getRevenueCatAndroidKey(): string | undefined {
  const key = process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY;
  if (!key || key.includes('your_revenuecat_public_key')) {
    return undefined;
  }
  return key;
}

function canUseNativeRevenueCat(): boolean {
  if (Platform.OS !== 'android') return false;
  if (!getRevenueCatAndroidKey()) return false;
  // Expo Go (storeClient) does not include custom Google Play Billing native code
  if (Constants.appOwnership === 'expo') return false;
  return true;
}

async function getPurchasesModule() {
  const mod = await import('react-native-purchases');
  return mod.default;
}

export async function initRevenueCat(): Promise<SubscriptionMode> {
  if (!canUseNativeRevenueCat()) {
    return 'mock';
  }
  const apiKey = getRevenueCatAndroidKey();
  if (!apiKey) return 'mock';

  try {
    const Purchases = await getPurchasesModule();
    if (!isConfigured) {
      Purchases.configure({ apiKey });
      isConfigured = true;
    }
    return 'revenuecat';
  } catch {
    return 'mock';
  }
}

export async function fetchEntitlementStatus(
  persistedMockPro = false,
): Promise<SubscriptionCheckResult> {
  const mode = await initRevenueCat();
  if (mode === 'mock') {
    return {
      isPro: persistedMockPro,
      planLabel: persistedMockPro ? `${PRO_PLAN_LABEL} (Mock)` : FREE_PLAN_LABEL,
      mode: 'mock',
    };
  }

  try {
    const Purchases = await getPurchasesModule();
    const customerInfo = await Purchases.getCustomerInfo();
    const activeEntitlements = customerInfo.entitlements.active ?? {};
    const hasPro =
      Boolean(activeEntitlements[PRO_ENTITLEMENT_ID]) ||
      Object.keys(activeEntitlements).length > 0;

    return {
      isPro: hasPro,
      planLabel: hasPro ? PRO_PLAN_LABEL : FREE_PLAN_LABEL,
      mode: 'revenuecat',
    };
  } catch {
    return {
      isPro: persistedMockPro,
      planLabel: persistedMockPro ? PRO_PLAN_LABEL : FREE_PLAN_LABEL,
      mode: 'mock',
    };
  }
}

export async function purchaseMonthlySubscription(): Promise<SubscriptionCheckResult> {
  const mode = await initRevenueCat();
  if (mode === 'mock') {
    return {
      isPro: true,
      planLabel: `${PRO_PLAN_LABEL} (Mock)`,
      mode: 'mock',
    };
  }

  try {
    const Purchases = await getPurchasesModule();
    const offerings = await Purchases.getOfferings();
    const current = offerings.current;
    const pkg = current?.monthly ?? current?.availablePackages?.[0];

    if (!pkg) {
      throw new Error('Monthly ₹99 plan is currently unavailable in Play Store offerings.');
    }

    const { customerInfo } = await Purchases.purchasePackage(pkg);
    const activeEntitlements = customerInfo.entitlements.active ?? {};
    const hasPro =
      Boolean(activeEntitlements[PRO_ENTITLEMENT_ID]) ||
      Object.keys(activeEntitlements).length > 0;

    return {
      isPro: hasPro,
      planLabel: hasPro ? PRO_PLAN_LABEL : FREE_PLAN_LABEL,
      mode: 'revenuecat',
    };
  } catch (err) {
    const maybeErr = err as { userCancelled?: boolean };
    if (maybeErr?.userCancelled) {
      return {
        isPro: false,
        planLabel: FREE_PLAN_LABEL,
        mode: 'revenuecat',
        cancelled: true,
      };
    }
    throw err;
  }
}

export async function restoreUserPurchases(
  persistedMockPro = false,
): Promise<SubscriptionCheckResult> {
  const mode = await initRevenueCat();
  if (mode === 'mock') {
    return {
      isPro: persistedMockPro,
      planLabel: persistedMockPro ? `${PRO_PLAN_LABEL} (Mock)` : FREE_PLAN_LABEL,
      mode: 'mock',
    };
  }

  const Purchases = await getPurchasesModule();
  const customerInfo = await Purchases.restorePurchases();
  const activeEntitlements = customerInfo.entitlements.active ?? {};
  const hasPro =
    Boolean(activeEntitlements[PRO_ENTITLEMENT_ID]) ||
    Object.keys(activeEntitlements).length > 0;

  return {
    isPro: hasPro,
    planLabel: hasPro ? PRO_PLAN_LABEL : FREE_PLAN_LABEL,
    mode: 'revenuecat',
  };
}
