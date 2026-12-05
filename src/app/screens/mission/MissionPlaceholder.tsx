import { MISSIONS } from "../../../universes/coding/levels/index.ts";
import { DIFFICULTY_NAMES } from "../../../universes/coding/levels/daily.ts";
import { Starfield } from "../../components/Starfield.tsx";

export function MissionPlaceholder({ index, onBack }: { index: number | null; onBack: () => void }) {
  const mission = index === null ? null : MISSIONS[index];
  const title = !mission
    ? "Tekenblad"
    : mission.daily
      ? `Missie van vandaag · ${DIFFICULTY_NAMES[mission.daily]}`
      : `Missie ${(index as number) + 1} · ${mission.name}`;
  return (
    <div id="scr">
      <div className="s-scene">
        <Starfield fill="#0b1030" />
        <div className="t-wrap">
          <div className="t-panel panel hazard">
            <p className="kicker">{title}</p>
            <h1>Bijna klaar!</h1>
            <p>Dit scherm komt nog in de nieuwe versie.</p>
            <div className="t-btns">
              <button className="sbtn go" onClick={onBack} autoFocus>
                Terug
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
