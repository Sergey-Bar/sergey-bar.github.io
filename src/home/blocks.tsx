import type { ReactNode } from "react";

import { ArrowRightIcon } from "@/home/icons";
import { topicById, type TopicId } from "@/home/topics";
import { CloseIcon } from "@/components/icons";

/**
 * One topic: a tile on the page with the gist, and a sheet over the page with
 * the whole of it. The sheet is a native popover, so it opens, closes on Escape
 * or a press outside, and hands focus back without a script.
 */
export function Topic({
  id,
  brief,
  detail,
  children,
}: {
  id: TopicId;
  /** The tile's one line where there is no room for its body (a phone). */
  brief?: string;
  /** The sheet's content. */
  detail: ReactNode;
  /** The tile's body. */
  children: ReactNode;
}) {
  const { label } = topicById[id];
  return (
    <section className={`tile tile-${id}`} aria-labelledby={`${id}-title`}>
      <header className="tile-head">
        <h2 id={`${id}-title`}>{label}</h2>
        <button type="button" className="tile-open" popoverTarget={id} aria-label={`Details: ${label}`}>
          <span>Details</span>
          <ArrowRightIcon size={14} />
        </button>
      </header>
      {brief ? <p className="tile-brief">{brief}</p> : null}
      <div className={brief ? "tile-body tile-full" : "tile-body"}>{children}</div>
      <div id={id} popover="auto" role="dialog" aria-labelledby={`${id}-heading`} className="sheet" tabIndex={-1}>
        <header className="sheet-head">
          <h2 id={`${id}-heading`}>{label}</h2>
          <button type="button" className="page-control" popoverTarget={id} popoverTargetAction="hide" aria-label={`Close ${label}`}>
            <CloseIcon size={18} />
          </button>
        </header>
        <div className="sheet-body">{detail}</div>
      </div>
    </section>
  );
}

/** A card: an optional eyebrow, title and one figure it leads with, then the detail. */
export function Card({
  title,
  eyebrow,
  stat,
  children,
}: {
  title?: string;
  eyebrow?: string;
  /** One figure the card leads with: the hierarchy is title, number, detail. */
  stat?: { value: string; label: string };
  children: ReactNode;
}) {
  return (
    <article className="card">
      {eyebrow || title ? (
        <header className="card-head">
          {eyebrow ? <p className="data card-eyebrow">{eyebrow}</p> : null}
          {title ? <h3 className="card-title">{title}</h3> : null}
          {stat ? (
            <p className="card-stat">
              <span className="card-stat-value">{stat.value}</span>
              <span className="card-stat-label">{stat.label}</span>
            </p>
          ) : null}
        </header>
      ) : null}
      {children}
    </article>
  );
}
