import { Fragment, type ReactNode } from "react";

/**
 * A translated sentence with elements, such as a link, in some of its {placeholders}. `t()` keeps a placeholder it
 * was given no value for, so each language can put the element where its grammar needs it.
 */
export function Interpolate({
  text,
  values,
}: {
  text: string;
  values: Record<string, ReactNode>;
}) {
  return text.split(/(\{\w+\})/).map((part, i) => {
    const name = /^\{(\w+)\}$/.exec(part)?.[1];
    return (
      <Fragment key={i}>
        {name !== undefined && name in values ? values[name] : part}
      </Fragment>
    );
  });
}
