import { cn } from "@/registry/new-york/lib/utils"
import { Kbd, KbdGroup } from "@/registry/new-york/ui/kbd"
import type { Html } from "effect/ui/html"

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * Two columns, keys and what they do. `size: "compact"` trims its rows:
 * `KeyboardTable(h).children(KeyboardTableItem(h, { keys: ["Shift", "Tab"] }).children("Moves back."))`.
 */
export const KeyboardTable = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & {
    /** Names the table for screen readers, when a page has several. */
    readonly label?: string | undefined
    readonly size?: "default" | "compact" | undefined
  } = {}
) =>
  h.tbody.class("divide-y").forward((rows) =>
    h.div
      .class(
        cn(
          "group/keyboard-table bg-card text-card-foreground w-full min-w-0 overflow-x-auto rounded-xl border",
          options.class
        )
      )
      .attr("data-size", options.size ?? "default")
      .children(
        h.table
          .class("w-full text-start text-sm")
          .attr("aria-label", options.label ?? "Keyboard shortcuts")
          .children(
            h.thead.class("bg-muted/50 text-muted-foreground border-b text-xs")
              .children(
                h.tr.children(
                  ["Key", "Description"].map((name) =>
                    h.th
                      .key(name)
                      .attr("scope", "col")
                      .class(
                        "px-4 py-2.5 text-start font-medium group-data-[size=compact]/keyboard-table:py-1.5"
                      )
                      .children(name)
                  )
                )
              ),
            rows
          )
      )
  )

/** One shortcut. Several `keys` are pressed together. `plain` draws flat caps without a border. */
export const KeyboardTableItem = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & {
    readonly keys: ReadonlyArray<string>
    readonly plain?: boolean | undefined
  }
) =>
  h.td
    .class(
      "text-pretty px-4 py-2.5 group-data-[size=compact]/keyboard-table:py-1.5"
    )
    .forward((description) =>
      h.tr.class(options.class).children(
        h.td
          .class(
            "w-2/5 px-4 py-2.5 whitespace-nowrap group-data-[size=compact]/keyboard-table:py-1.5"
          )
          .children(
            KbdGroup(h).children(
              options.keys.flatMap((key, index) => [
                index > 0 &&
                h.span.key(`plus-${index}`).class(
                  "text-muted-foreground text-xs"
                ).children("+"),
                Kbd(h, {
                  class: options.plain === true
                    ? undefined
                    : "bg-background text-foreground border"
                }).key(`key-${index}`).children(key)
              ])
            )
          ),
        description
      )
    )
