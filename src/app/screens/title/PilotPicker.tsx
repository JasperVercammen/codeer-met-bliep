import { useEffect, useRef } from "react";
import type { Pilot } from "../../../core/types.ts";
import { MAX_PILOTS, robotOf } from "../../../core/pilots.ts";
import { Robot } from "../../components/Robot.tsx";
import { useT } from "../../hooks.ts";
import { isTouchScreen } from "../../components/touch.ts";

interface Props {
  pilots: Pilot[];
  activeId: string | null;
  editing: boolean;
  focusId: string | null;
  focusToggle: boolean;
  onPick: (pilot: Pilot) => void;
  onAdd: () => void;
  onToggleEditing: () => void;
}

export function PilotPicker({
  pilots,
  activeId,
  editing,
  focusId,
  focusToggle,
  onPick,
  onAdd,
  onToggleEditing,
}: Props) {
  const t = useT();
  const root = useRef<HTMLDivElement>(null);
  const initialMount = useRef(true);

  useEffect(() => {
    const body = root.current;
    const onInitialMount = initialMount.current;
    initialMount.current = false;
    if (!body || (onInitialMount && isTouchScreen())) return;
    const target =
      (focusToggle && body.querySelector<HTMLElement>("[data-mode]")) ||
      (focusId && body.querySelector<HTMLElement>(`[data-id="${focusId}"]`)) ||
      body.querySelector<HTMLElement>(".t-pilot.on .t-pick") ||
      body.querySelector<HTMLElement>(".t-pick");
    target?.focus();
  }, [editing, focusId, focusToggle]);

  return (
    <div ref={root}>
      <p className="kicker" aria-live="polite">
        {t(editing ? "pilots.tapToEdit" : "pilots.whoFlies")}
      </p>
      <div className={"t-pilots" + (editing ? " edit" : "")}>
        {pilots.map(pilot => (
          <div key={pilot.id} className={"t-pilot" + (pilot.id === activeId ? " on" : "")}>
            <button
              className="t-pick"
              data-id={pilot.id}
              aria-label={editing ? t("pilots.editPilot", { name: pilot.name }) : undefined}
              onClick={() => onPick(pilot)}
            >
              <Robot robot={robotOf(pilot)} />
              <b>{pilot.name}</b>
              {editing && (
                <span className="t-badge" aria-hidden="true">
                  ✎
                </span>
              )}
            </button>
          </div>
        ))}
        {pilots.length < MAX_PILOTS && (
          <button className="t-pick t-add" onClick={onAdd}>
            <span className="t-plus">+</span>
            <b>{t("pilots.new")}</b>
          </button>
        )}
      </div>
      {editing ? (
        <div className="t-btns">
          <button className="sbtn go" data-mode onClick={onToggleEditing}>
            {t("pilots.done")}
          </button>
        </div>
      ) : (
        <button type="button" className="t-other" data-mode onClick={onToggleEditing}>
          {t("pilots.edit")}
        </button>
      )}
    </div>
  );
}
