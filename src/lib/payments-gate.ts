import { Platform } from 'react-native';

/**
 * App Store companion mode: iOS never opens Bachs/Paystack/hosted checkout.
 * Users can still sign in and use content already purchased on web/Android.
 * Do not add purchase links or “open web to buy” CTAs — that re-triggers steering.
 */
export function isIosPurchaseBlocked() {
  return Platform.OS === 'ios';
}

export const IOS_COMPANION_TITLE = 'Purchases unavailable on iOS';

export const IOS_COMPANION_BODY =
  'This iOS app does not process payments. You can still sign in and use features already active on your JMJ account. Funding and plan changes are managed outside the App Store.';

export function assertPurchasesAllowed() {
  if (isIosPurchaseBlocked()) {
    throw new Error(IOS_COMPANION_BODY);
  }
}
