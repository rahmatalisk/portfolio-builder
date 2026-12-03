"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * false while the page is still plain server HTML, true once React is running in the browser.
 * Forms that are sent with JavaScript (log in, sign up …) use it to keep their button off until
 * then. Otherwise a fast tap would send the form the old browser way, with the password in the web address.
 */
export function useHydrated() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
