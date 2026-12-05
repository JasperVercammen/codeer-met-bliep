import { useT } from "../hooks.ts";
import { KEY_COLORS } from "../../universes/coding/defs.ts";
import { world } from "../../universes/coding/engine.ts";
import type { MissionSession } from "./session.ts";

function Key({ color }: { color: string }) {
  const fill = KEY_COLORS[color].key;
  return (
    <svg width="22" height="14" viewBox="0 0 22 14" aria-hidden="true">
      <circle cx="5" cy="7" r="4" fill={fill} stroke="#1d2b3a" strokeWidth="1.6" />
      <path
        d="M9 5.6h11v2.8h-2v2.6h-2.4V8.4H9z"
        fill={fill}
        stroke="#1d2b3a"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const usesCounter = (session: MissionSession) => {
  const text = JSON.stringify([session.workspace.program, session.workspace.magic]);
  return text.includes('"var"') || text.includes("setvar") || text.includes("incvar");
};

export function Hud({ session }: { session: MissionSession }) {
  const t = useT();
  if (!world) return null;
  const mission = session.mission;
  const parts: React.ReactNode[] = [];
  if (world.hasKeys) {
    const held = ["a", "c"].flatMap(color => Array(world.heldKeys[color as "a" | "c"]).fill(color));
    parts.push(
      <span key="keys">
        {t("hud.keys")} {held.length ? held.map((color, k) => <Key key={k} color={color} />) : t("hud.none")}
      </span>,
    );
  }
  if (mission && mission.loopSources && mission.loopSources.includes("stars"))
    parts.push(<span key="stars">{t("hud.stars", { count: world.collected.size })}</span>);
  if ((mission && mission.counter) || (!mission && usesCounter(session)))
    parts.push(<span key="counter">{t("hud.counter", { value: world.counter })}</span>);
  return (
    <div className="hud" hidden={!parts.length}>
      {parts}
    </div>
  );
}
