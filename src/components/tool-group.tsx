import { TechnicalTag, type ToolItem } from "@/components/technical-tag";
import { ToolboxIcon } from "@/components/toolbox-icons";
import { cn } from "@/lib/utils";
import type { ToolGroup as ToolGroupData } from "@/content/toolbox";
import { toolLogos } from "@/content/tool-logos";

/**
 * The tool's own mark: an image in the maker's colours, or a symbol from the
 * sprite in the brand's colour (the text's, where that would not read).
 */
function ToolLogo({ label }: { label: string }) {
  const logo = toolLogos[label];
  if (!logo) return null;
  if (logo[0].includes("."))
    return (
      // eslint-disable-next-line @next/next/no-img-element -- static export, brand assets
      <img
        src={`/tool-logos/${logo[0]}`}
        alt=""
        width={14}
        height={14}
        loading="lazy"
        decoding="async"
        className="size-3.5 shrink-0 object-contain"
      />
    );
  return (
    <svg className="size-3.5 shrink-0" style={{ color: logo[1] }} aria-hidden="true" focusable="false">
      <use href={`/tool-logos.svg#${logo[0]}`} />
    </svg>
  );
}

export function ToolGroup({ group }: { group: ToolGroupData }) {
  return (
    <div className="border-t border-line pt-5">
      <h3 className="flex items-center gap-2.5 t-small font-semibold text-ink">
        <ToolboxIcon id={group.id} />
        {group.title}
      </h3>
      {group.note ? (
        <p className="measure mt-2 max-w-[46ch] t-small text-muted">
          {group.note}
        </p>
      ) : null}
      <ul className="mt-4 flex flex-wrap gap-1.5">
        {group.items.map((item) => {
          const label = typeof item === "string" ? item : item.label;
          return (
            <li key={typeof item === "string" ? item : item.href}>
              <TechnicalTag href={typeof item === "string" ? undefined : item.href} className="gap-1.5">
                <ToolLogo label={label} />
                {label}
              </TechnicalTag>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function ToolboxGrid({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3",
        className,
      )}
    >
      {children}
    </div>
  );
}

export type { ToolItem };