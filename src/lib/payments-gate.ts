import { Platform } from 'react-native';

/**
 * Native companion mode (iOS + Android): never open Bachs/Paystack/hosted checkout
 * from the store apps. Users can still sign in and use content already purchased on web.
 * All payment processing stays on the JMJ web app.
 * Do not add purchase links or “open web to buy” CTAs from native — that risks store steering.
 */
export function isAppPurchaseBlocked() {
  return Platform.OS === 'ios' || Platform.OS === 'android';
}

/** @deprecated Prefer isAppPurchaseBlocked — kept for older call sites. */
export function isIosPurchaseBlocked() {
  return isAppPurchaseBlocked();
}

export const COMPANION_TITLE = 'Enjoy JMJ with your account';

export const COMPANION_BODY =
  'Signed-in features linked to your JMJ account are available here. In-app purchases and funding are not offered in this app.';

/** @deprecated Prefer COMPANION_TITLE */
export const IOS_COMPANION_TITLE = COMPANION_TITLE;

/** @deprecated Prefer COMPANION_BODY */
export const IOS_COMPANION_BODY = COMPANION_BODY;

export function assertPurchasesAllowed() {
  if (isAppPurchaseBlocked()) {
    throw new Error(COMPANION_BODY);
  }
}
