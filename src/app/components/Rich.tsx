import { Fragment, type ReactNode } from "react";
import { t, type Key, type Params } from "../../core/i18n/index.ts";

type Tags = Record<string, (children: ReactNode) => ReactNode>;

const DEFAULT_TAGS: Tags = {
  b: children => <b>{children}</b>,
  u: children => <u>{children}</u>,
  span: children => <span>{children}</span>,
};

const fill = (text: string, params: Params) =>
  text.replace(/\{(\w+)\}/g, (match, name: string) => (name in params ? String(params[name]) : match));

export function Rich({ k, params = {}, tags = {} }: { k: Key; params?: Params; tags?: Tags }) {
  const template = t(k, "count" in params ? { count: params.count } : undefined);
  const all = { ...DEFAULT_TAGS, ...tags };
  const parts = template.split(/(<(\w+)>.*?<\/\2>)/g);
  const nodes: ReactNode[] = [];
  for (let i = 0; i < parts.length; i += 3) {
    if (parts[i]) nodes.push(fill(parts[i], params));
    const tagged = parts[i + 1];
    if (!tagged) continue;
    const name = parts[i + 2];
    const inner = fill(tagged.slice(name.length + 2, -(name.length + 3)), params);
    nodes.push(all[name] ? all[name](inner) : inner);
  }
  return (
    <>
      {nodes.map((node, i) => (
        <Fragment key={i}>{node}</Fragment>
      ))}
    </>
  );
}
