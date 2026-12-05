import type { Program, ProgramNode, SenseDir, Sense } from "../../universes/coding/types.ts";
import { COLORS, ICON, isVar } from "../../universes/coding/defs.ts";
import { blockLabel, colorName, joinText, senseText } from "../../universes/coding/text.ts";
import { useT } from "../hooks.ts";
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
  const t = useT();
  const options = session.senseOptions;
  return (
    <>
      {!isVar(sense) && (
        <ActButton
          session={session}
          node={node}
          action={("dir" + suffix) as NodeAction}
          className="dirbtn"
          title={t("program.otherDirection")}
        >
          <Html html={ICON[dir]} />
          {blockLabel(t, dir)}
        </ActButton>
      )}
      {options.length > 1 ? (
        <ActButton
          session={session}
          node={node}
          action={("sense" + suffix) as NodeAction}
          className="sensebtn"
          title={t("program.switch")}
        >
          {senseText(t, sense)}
        </ActButton>
      ) : (
        senseText(t, sense)
      )}
    </>
  );
}

function Condition({ session, node }: Props & { node: ProgramNode }) {
  const t = useT();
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
              title={t("program.joinCycle")}
            >
              {joinText(t, node.join)}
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
            title={t("program.joinAddTitle")}
          >
            {t("program.joinAdd")}
          </ActButton>
        ))}
    </>
  );
}

function Body({ session, list, target, empty }: Props & { list: Program; target: string; empty: string }) {
  const t = useT();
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
        <div className="empty">{active ? t("program.pickNow") : empty}</div>
      )}
    </div>
  );
}

function NodeView({ session, node }: Props & { node: ProgramNode }) {
  const t = useT();
  const state =
    (session.crashId === node.id ? " crash" : "") + (session.current.includes(node.id) ? " run" : "");
  const remove = (
    <ActButton session={session} node={node} action="del" className="x" label={t("program.remove")}>
      ×
    </ActButton>
  );
  const head = (children: React.ReactNode) => (
    <div className="loop-head" onClick={event => event.stopPropagation()}>
      {children}
      {remove}
    </div>
  );
  const emptyBody = t("program.emptyBody");

  if (node.type === "loop") {
    const source = node.source || "num";
    return (
      <div className={"loop" + state} data-id={node.id}>
        {head(
          <>
            <Html html={ICON.loop} />
            {t("program.repeat")}{" "}
            {source === "num" ? (
              <>
                <ActButton
                  session={session}
                  node={node}
                  action="minus"
                  className="step"
                  label={t("program.fewer")}
                >
                  −
                </ActButton>
                <span className="num">{node.times}</span>
                <ActButton
                  session={session}
                  node={node}
                  action="plus"
                  className="step"
                  label={t("program.more")}
                >
                  +
                </ActButton>
              </>
            ) : (
              <span className="badge">
                {t(source === "stars" ? "program.sourceStars" : "program.sourceCounter")}
              </span>
            )}
            {session.loopSources.length > 1 && (
              <ActButton
                session={session}
                node={node}
                action="src"
                className="step"
                label={t("program.switchNumber")}
                title={t("program.switchNumberTitle")}
              >
                ⇄
              </ActButton>
            )}
            {t("program.times")}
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
              {t("program.while")} <Condition session={session} node={node} />
            </>
          ) : (
            <>
              <Html html={ICON.until} />
              {t("program.untilBattery")}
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
            {t("program.if")} <Condition session={session} node={node} />
          </>,
        )}
        <Body session={session} list={node.body!} target={String(node.id)} empty={t("program.thenEmpty")} />
        {!session.noElse && (
          <>
            <div className="else-label">{t("program.else")}</div>
            <Body session={session} list={node.else!} target={node.id + "e"} empty={t("program.elseEmpty")} />
          </>
        )}
      </div>
    );
  if (node.type === "setvar")
    return (
      <div className={"chip t-setvar" + state} data-id={node.id}>
        <Html html={ICON.setvar} />
        {t("block.setvar")}
        <ActButton session={session} node={node} action="minus" className="step" label={t("program.lower")}>
          −
        </ActButton>
        <span className="num">{node.value}</span>
        <ActButton session={session} node={node} action="plus" className="step" label={t("program.higher")}>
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
          title={t("program.otherColor")}
          onClick={event => {
            event.stopPropagation();
            session.act(node.id, "cycle");
          }}
        >
          {colorName(t, node.color!)}
        </span>
        {remove}
      </div>
    );
  return (
    <div className={`chip t-${node.type}` + state} data-id={node.id}>
      <Html html={ICON[node.type]} />
      {blockLabel(t, node.type)}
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
