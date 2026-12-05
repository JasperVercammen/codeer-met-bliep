import { useSyncExternalStore } from "react";
import { createSignal } from "../../core/store.ts";

interface InstallPrompt extends Event {
  prompt: () => void;
  userChoice: Promise<unknown>;
}

const signal = createSignal();
let installPrompt: InstallPrompt | null = null;
let installed = false;

export const standalone =
  typeof matchMedia !== "undefined" &&
  (matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true);

const set = (prompt: InstallPrompt | null) => {
  installPrompt = prompt;
  signal.emit();
};

if (typeof window !== "undefined") {
  addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    set(event as InstallPrompt);
  });
  addEventListener("appinstalled", () => {
    installed = true;
    set(null);
  });
}

export const useCanInstall = () => useSyncExternalStore(signal.subscribe, () => installPrompt !== null);
export const useInstalled = () => useSyncExternalStore(signal.subscribe, () => installed);

export const isIosTouchDevice = () =>
  /iPad|iPhone|iPod|Macintosh/.test(navigator.userAgent) && "ontouchend" in document;

export async function promptInstall() {
  const prompt = installPrompt;
  if (!prompt) return;
  prompt.prompt();
  try {
    await prompt.userChoice;
  } catch {}
  set(null);
}
