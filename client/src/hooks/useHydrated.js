import { useSyncExternalStore } from "react";

// Browser preferences and overlays are unavailable at build time.
const subscribe = () => () => {};
const client = () => true;
const server = () => false;

export function useHydrated() {
  return useSyncExternalStore(subscribe, client, server);
}
