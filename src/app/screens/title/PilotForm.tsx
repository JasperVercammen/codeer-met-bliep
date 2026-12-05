import { useEffect, useRef, useState } from "react";
import type { Pilot } from "../../../core/types.ts";
import { ROBOTS, robotLabel } from "../../../core/pilots.ts";
import { useT } from "../../hooks.ts";
import { beep } from "../../../core/sound.ts";
import { Robot } from "../../components/Robot.tsx";
import { shake } from "../../components/feedback.ts";

const ARROW_STEP: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

interface Props {
  pilot: Pilot | null;
  defaultRobot: number;
  canGoBack: boolean;
  onSave: (name: string, robot: number) => void;
  onBack: () => void;
  onRemove: () => void;
}

export function PilotForm({ pilot, defaultRobot, canGoBack, onSave, onBack, onRemove }: Props) {
  const t = useT();
  const [name, setName] = useState(pilot ? pilot.name : "");
  const [robot, setRobot] = useState(pilot && ROBOTS[pilot.robot] ? pilot.robot : pilot ? 0 : defaultRobot);
  const input = useRef<HTMLInputElement>(null);
  const label = useRef<HTMLLabelElement>(null);
  const robots = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (input.current?.value) label.current?.focus();
    else input.current?.focus();
  }, []);

  const choose = (next: number) => {
    setRobot(next);
    beep(500 + next * 60, 0.08, "triangle", 0.05);
  };

  const onRobotKey = (event: React.KeyboardEvent) => {
    const step = ARROW_STEP[event.key];
    if (!step) return;
    event.preventDefault();
    const next = (robot + step + ROBOTS.length) % ROBOTS.length;
    setRobot(next);
    robots.current?.querySelector<HTMLElement>(`[data-robot="${next}"]`)?.focus();
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      input.current?.focus();
      shake(input.current);
      return;
    }
    onSave(trimmed, robot);
  };

  return (
    <form className="t-form" onSubmit={submit}>
      <label ref={label} className="kicker" htmlFor="t-name" tabIndex={-1}>
        {t(pilot ? "pilotForm.editTitle" : "pilotForm.newTitle")}
      </label>
      <div className="t-row">
        <input
          ref={input}
          id="t-name"
          maxLength={16}
          autoComplete="off"
          placeholder={t("pilotForm.namePlaceholder")}
          value={name}
          onChange={event => setName(event.target.value)}
        />
      </div>
      <p className="kicker t-rlbl" id="t-rlbl">
        {t("pilotForm.chooseRobot")}
      </p>
      <div
        ref={robots}
        className="t-robots"
        role="radiogroup"
        aria-labelledby="t-rlbl"
        onKeyDown={onRobotKey}
      >
        {ROBOTS.map((colors, index) => (
          <button
            key={index}
            type="button"
            role="radio"
            data-robot={index}
            aria-label={robotLabel(colors)}
            aria-checked={index === robot}
            tabIndex={index === robot ? 0 : -1}
            onClick={() => choose(index)}
          >
            <Robot robot={colors} />
          </button>
        ))}
      </div>
      <div className="t-btns">
        {canGoBack && (
          <button type="button" className="sbtn" onClick={onBack}>
            {t("common.back")}
          </button>
        )}
        <button className="sbtn go">{t(pilot ? "pilotForm.save" : "pilotForm.launch")}</button>
      </div>
      {pilot && (
        <button type="button" className="t-other" onClick={onRemove}>
          {t("pilotForm.remove")}
        </button>
      )}
    </form>
  );
}
