import type { Program, ProgramNode, SenseDir, Sense } from "../../universes/coding/types.ts";
import { COLOR_NAMES, COLORS, ICON, JOIN_LABEL, LABEL, SENSE, isVar } from "../../universes/coding/defs.ts";
import { Html } from "../components/Html.tsx";
import type { MissionSession, NodeAction } from "./session.ts";

interface Props {
  session: MissionSession;
}

function ActButton({
  session,
  node,
  action,
  className,
  label,
  title,
  children,
}: Props & {
  node: ProgramNode;
  action: NodeAction;
  className: string;
  label?: string;
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      className={className}
      data-act={action}
      data-id={node.id}
      aria-label={label}
      title={title}
      onClick={event => {
        event.stopPropagation();
        session.act(node.id, action);
      }}
    >
      {children}
    </button>
  );
}

function Clause({
  session,
  node,
  dir,
  sense,
  suffix,
}: Props & { node: ProgramNode; dir: SenseDir; sense: Sense; suffix: "" | "2" }) {
  const options = session.senseOptions;
  return (
    <>
      {!isVar(sense) && (
        <ActButton
          session={session}
          node={node}
          action={("dir" + suffix) as NodeAction}
          className="dirbtn"
          title="Klik voor een andere richting"
        >
          <Html html={ICON[dir]} />
          {LABEL[dir]}
        </ActButton>
      )}
      {options.length > 1 ? (
        <ActButton
          session={session}
          node={node}
          action={("sense" + suffix) as NodeAction}
          className="sensebtn"
          title="Klik om te wisselen"
        >
          {SENSE[sense]}
        </ActButton>
      ) : (
        SENSE[sense]
      )}
    </>
  );
}

function Condition({ session, node }: Props & { node: ProgramNode }) {
  const logic = !!session.mission && !!session.mission.logic;
  return (
    <>
      <Clause session={session} node={node} dir={node.dir!} sense={node.sense || "free"} suffix="" />
      {logic &&
        (node.join && node.second ? (
          <>
            <ActButton
              session={session}
              node={node}
              action="join"
              className="joinbtn"
              title="Klik voor en / of / weg"
            >
              {JOIN_LABEL[node.join]}
            </ActButton>
            <Clause
              session={session}
              node={node}
              dir={node.second.dir}
              sense={node.second.sense}
              suffix="2"
            />
          </>
        ) : (
          <ActButton
            session={session}
            node={node}
            action="join"
            className="joinbtn add"
            title="Voeg ‘en’ of ‘of’ toe"
          >
            + en/of
          </ActButton>
        ))}
    </>
  );
}

function Body({ session, list, target, empty }: Props & { list: Program; target: string; empty: string }) {
  const active = session.target === target;
  return (
    <div
      className={"loop-body" + (active ? " active" : "")}
      data-target={target}
      onClick={event => {
        event.stopPropagation();
        session.select(target);
      }}
    >
      {list.length ? (
        list.map(child => <NodeView key={child.id} session={session} node={child} />)
      ) : (
        <div className="empty">{active ? "Kies nu een blok!" : empty}</div>
      )}
    </div>
  );
}

function NodeView({ session, node }: Props & { node: ProgramNode }) {
  const state =
    (session.crashId === node.id ? " crash" : "") + (session.current.includes(node.id) ? " run" : "");
  const remove = (
    <ActButton session={session} node={node} action="del" className="x" label="Verwijder">
      ×
    </ActButton>
  );
  const head = (children: React.ReactNode) => (
    <div className="loop-head" onClick={event => event.stopPropagation()}>
      {children}
      {remove}
    </div>
  );
  const emptyBody = "Leeg. Klik hier en kies een blok.";

  if (node.type === "loop") {
    const source = node.source || "num";
    return (
      <div className={"loop" + state} data-id={node.id}>
        {head(
          <>
            <Html html={ICON.loop} />
            herhaal{" "}
            {source === "num" ? (
              <>
                <ActButton session={session} node={node} action="minus" className="step" label="Minder keer">
                  −
                </ActButton>
                <span className="num">{node.times}</span>
                <ActButton session={session} node={node} action="plus" className="step" label="Meer keer">
                  +
                </ActButton>
              </>
            ) : (
              <span className="badge">{source === "stars" ? "★ sterren" : "teller"}</span>
            )}
            {session.loopSources.length > 1 && (
              <ActButton
                session={session}
                node={node}
                action="src"
                className="step"
                label="Wissel getal"
                title="Wissel tussen getal, sterren en teller"
              >
                ⇄
              </ActButton>
            )}
            keer
          </>,
        )}
        <Body session={session} list={node.body!} target={String(node.id)} empty={emptyBody} />
      </div>
    );
  }
  if (node.type === "whileB" || node.type === "until") {
    const kind = node.type === "whileB" ? " k-while" : " k-until";
    return (
      <div className={"loop" + kind + state} data-id={node.id}>
        {head(
          node.type === "whileB" ? (
            <>
              <Html html={ICON.whileB} />
              zolang <Condition session={session} node={node} />
            </>
          ) : (
            <>
              <Html html={ICON.until} />
              herhaal tot de batterij
            </>
          ),
        )}
        <Body session={session} list={node.body!} target={String(node.id)} empty={emptyBody} />
      </div>
    );
  }
  if (node.type === "if")
    return (
      <div className={"loop k-if" + state} data-id={node.id}>
        {head(
          <>
            <Html html={ICON.if} />
            als <Condition session={session} node={node} />
          </>,
        )}
        <Body
          session={session}
          list={node.body!}
          target={String(node.id)}
          empty="Wat doet Bliep dan? Klik hier."
        />
        {!session.noElse && (
          <>
            <div className="else-label">anders</div>
            <Body
              session={session}
              list={node.else!}
              target={node.id + "e"}
              empty="Wat doet Bliep anders? Klik hier."
            />
          </>
        )}
      </div>
    );
  if (node.type === "setvar")
    return (
      <div className={"chip t-setvar" + state} data-id={node.id}>
        <Html html={ICON.setvar} />
        zet teller op
        <ActButton session={session} node={node} action="minus" className="step" label="Lager">
          −
        </ActButton>
        <span className="num">{node.value}</span>
        <ActButton session={session} node={node} action="plus" className="step" label="Hoger">
          +
        </ActButton>
        {remove}
      </div>
    );
  if (node.type === "color")
    return (
      <div
        className={"chip t-color" + (node.color === 1 ? " light" : "") + state}
        data-id={node.id}
        style={{ "--c": COLORS[node.color!] } as React.CSSProperties}
      >
        <Html html={ICON.color} />
        <span
          className="lbl"
          title="Klik voor een andere kleur"
          onClick={event => {
            event.stopPropagation();
            session.act(node.id, "cycle");
          }}
        >
          {COLOR_NAMES[node.color!]}
        </span>
        {remove}
      </div>
    );
  return (
    <div className={`chip t-${node.type}` + state} data-id={node.id}>
      <Html html={ICON[node.type]} />
      {LABEL[node.type]}
      {remove}
    </div>
  );
}

export function ProgramView({
  session,
  list,
  target,
  empty,
  className,
}: Props & { list: Program; target: "" | "fn"; empty: string; className: string }) {
  const active = (target === "" ? null : target) === session.target;
  return (
    <div
      className={className + (active ? " active" : "")}
      data-target={target}
      onClick={() => session.select(target === "" ? null : target)}
    >
      {list.length ? (
        list.map(node => <NodeView key={node.id} session={session} node={node} />)
      ) : (
        <div className="empty">{empty}</div>
      )}
    </div>
  );
}
