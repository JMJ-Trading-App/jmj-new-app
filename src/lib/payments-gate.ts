import { Platform } from 'react-native';

/**
 * App Store companion mode: iOS never opens Bachs/Paystack/hosted checkout.
 * Users can still sign in and use content already purchased on web/Android.
 * Do not add purchase links or “open web to buy” CTAs — that re-triggers steering.
 */
export function isIosPurchaseBlocked() {
  return Platform.OS === 'ios';
}

export const IOS_COMPANION_TITLE = 'Enjoy JMJ with your account';

export const IOS_COMPANION_BODY =
  'Everything linked to your JMJ account is ready here. To explore plans or add funds, visit JMJ from any browser.';

export function assertPurchasesAllowed() {
  if (isIosPurchaseBlocked()) {
    throw new Error(IOS_COMPANION_BODY);
  }
}
