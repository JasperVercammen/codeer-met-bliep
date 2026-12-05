import { useEffect, useRef, useState } from "react";
import type { Pilot } from "../../../core/types.ts";
import { shake } from "../../components/feedback.ts";
import { Rich } from "../../components/Rich.tsx";
import { useT } from "../../hooks.ts";

interface Props {
  pilot: Pilot;
  onRemove: () => void;
  onBack: () => void;
}

export function RemovePilot({ pilot, onRemove, onBack }: Props) {
  const t = useT();
  const [question] = useState(() => ({
    a: 12 + Math.floor(Math.random() * 8),
    b: 3 + Math.floor(Math.random() * 7),
  }));
  const [answer, setAnswer] = useState("");
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => input.current?.focus(), []);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (+answer !== question.a * question.b) {
      setAnswer("");
      input.current?.focus();
      shake(input.current);
      return;
    }
    onRemove();
  };

  return (
    <form className="t-form t-del" onSubmit={submit}>
      <p className="kicker">{t("common.forParents")}</p>
      <p>
        <Rich k="removePilot.question" params={{ name: pilot.name }} />
      </p>
      <label className="ask-gate">
        <span>{t("common.grownUpQuestion", question)}</span>
        <input
          ref={input}
          inputMode="numeric"
          maxLength={3}
          autoComplete="off"
          value={answer}
          onChange={event => setAnswer(event.target.value)}
        />
      </label>
      <div className="t-btns">
        <button type="button" className="sbtn" onClick={onBack}>
          {t("common.back")}
        </button>
        <button className="sbtn go">{t("removePilot.confirm")}</button>
      </div>
    </form>
  );
}
