import { LANGUAGES, type Language } from "../../../core/i18n/index.ts";
import { setLanguage } from "../../../core/settings.ts";
import { click } from "../../components/feedback.ts";
import { useSettings, useT } from "../../hooks.ts";

export function LanguagePicker() {
  const { language } = useSettings();
  const t = useT();
  return (
    <div className="t-lang" role="group" aria-label={t("language.label")}>
      {(Object.keys(LANGUAGES) as Language[]).map(code => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-pressed={code === language}
          onClick={() => {
            if (code === language) return;
            click();
            setLanguage(code);
          }}
        >
          {LANGUAGES[code]}
        </button>
      ))}
    </div>
  );
}
