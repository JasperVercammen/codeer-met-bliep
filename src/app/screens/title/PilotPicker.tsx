import { useEffect, useRef } from "react";
import type { Pilot } from "../../../core/types.ts";
import { MAX_PILOTS, robotOf } from "../../../core/pilots.ts";
import { Robot } from "../../components/Robot.tsx";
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
        {editing ? "Tik op een piloot om aan te passen" : "Wie gaat er vliegen?"}
      </p>
      <div className={"t-pilots" + (editing ? " edit" : "")}>
        {pilots.map(pilot => (
          <div key={pilot.id} className={"t-pilot" + (pilot.id === activeId ? " on" : "")}>
            <button
              className="t-pick"
              data-id={pilot.id}
              aria-label={editing ? `${pilot.name} aanpassen` : undefined}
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
            <b>Nieuwe piloot</b>
          </button>
        )}
      </div>
      {editing ? (
        <div className="t-btns">
          <button className="sbtn go" data-mode onClick={onToggleEditing}>
            Klaar
          </button>
        </div>
      ) : (
        <button type="button" className="t-other" data-mode onClick={onToggleEditing}>
          Piloten aanpassen
        </button>
      )}
    </div>
  );
}
