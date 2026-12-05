import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./game.css";
import { App } from "./App.tsx";
import { currentSettings } from "../core/settings.ts";
import { t } from "../core/i18n/index.ts";

document.documentElement.lang = currentSettings().language;
document.title = t("app.title");

createRoot(document.getElementById("root") as HTMLElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

if (import.meta.env.PROD && "serviceWorker" in navigator)
  navigator.serviceWorker.register(import.meta.env.BASE_URL + "sw.js").catch(() => {});
