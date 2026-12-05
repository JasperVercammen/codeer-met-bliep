import { useEffect, useRef, useState } from "react";
import type { Pilot } from "../../../core/types.ts";
import { shake } from "../../components/feedback.ts";

interface Props {
  pilot: Pilot;
  onRemove: () => void;
  onBack: () => void;
}

export function RemovePilot({ pilot, onRemove, onBack }: Props) {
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
      <p className="kicker">Voor ouders</p>
      <p>
        Piloot <b>{pilot.name}</b> verwijderen? Alle sterren en missies van {pilot.name} zijn dan weg.
      </p>
      <label className="ask-gate">
        <span>
          Ben je een grote mens? Hoeveel is {question.a} × {question.b}?
        </span>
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
          Terug
        </button>
        <button className="sbtn go">Verwijder</button>
      </div>
    </form>
  );
}
