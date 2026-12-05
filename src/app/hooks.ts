import { useSyncExternalStore } from "react";
import { pilotsSnapshot, subscribePilots } from "../core/pilots.ts";
import { currentSettings, subscribeSettings } from "../core/settings.ts";
import { useMemo } from "react";
import { translate, type Translate } from "../core/i18n/index.ts";
import { progressSnapshot, subscribeProgress } from "../universes/coding/progress.ts";

export const usePilots = () => useSyncExternalStore(subscribePilots, pilotsSnapshot);

export const useSettings = () => useSyncExternalStore(subscribeSettings, currentSettings);

export function useActivePilot() {
  const { list, active } = usePilots();
  return list.find(pilot => pilot.id === active) || null;
}

export function useProgress(pilotId: string | null) {
  return useSyncExternalStore(subscribeProgress, () => progressSnapshot(pilotId));
}

export const useLanguage = () => useSyncExternalStore(subscribeSettings, () => currentSettings().language);

export function useT(): Translate {
  const language = useLanguage();
  return useMemo(() => (key, params) => translate(language, key, params), [language]);
}
