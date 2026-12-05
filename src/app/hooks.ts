import { useSyncExternalStore } from "react";
import { pilotsSnapshot, subscribePilots } from "../core/pilots.ts";
import { currentSettings, subscribeSettings } from "../core/settings.ts";

export const usePilots = () => useSyncExternalStore(subscribePilots, pilotsSnapshot);

export const useSettings = () => useSyncExternalStore(subscribeSettings, currentSettings);
