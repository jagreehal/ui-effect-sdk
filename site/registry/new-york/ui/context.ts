import { Icon } from "@/registry/new-york/lib/icon"
import { TriangleAlertIcon } from "@/registry/new-york/lib/icons"
import { Button } from "@/registry/new-york/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger
} from "@/registry/new-york/ui/popover"
import type { Html } from "effect/ui/html"
import {
  Progress,
  ProgressIndicator,
  ProgressTrack
} from "ui-effect-sdk/progress"

/** From here on the button warns, in percent. */
const WARN_AT = 80

const count = new Intl.NumberFormat("en-US")

const row = <Msg>(h: Html.H<Msg>, label: string, tokens: number) =>
  h.div.key(label).class("flex justify-between gap-4").children(
    h.dt.class("text-muted-foreground").children(label),
    h.dd.class("tabular-nums").children(count.format(tokens))
  )

/**
 * How full a chat's context window is, on a button. Hovering or pressing it
 * opens the token counts, so it works by touch too:
 * `Context(h, { limit: 200_000, tokens: { "Your messages": 9_400, Replies: 5_100 } })`.
 * Register its elements once: `import "@ui-sdk/web/popover"` and `import "@ui-sdk/web/progress"`.
 */
export const Context = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly limit: number
    /** Tokens in use, by where they came from. */
    readonly tokens: Readonly<Record<string, number>>
    readonly class?: string | undefined
  }
) => {
  const parts = Object.entries(options.tokens)
  const used = parts.reduce((sum, [, tokens]) => sum + tokens, 0)
  const percent = Math.min(100, Math.round(used / options.limit * 100))
  const full = percent >= WARN_AT

  return Popover(h).attr("open-on-hover", "").children(
    PopoverTrigger(h)(
      Button(h, {
        variant: full ? "destructive" : "outline",
        size: "sm",
        class: options.class
      }).children(
        full && Icon(h, TriangleAlertIcon),
        h.span.class("tabular-nums").children(
          full ? `${percent}% context, nearly full` : `${percent}% context`
        )
      )
    ),
    PopoverContent(h, { class: "w-60 gap-3 p-3" }).children(
      PopoverTitle(h, { class: "flex justify-between gap-4" }).children(
        "Context window",
        h.span.class("text-muted-foreground font-normal tabular-nums").children(
          `${percent}%`
        )
      ),
      Progress(h)
        .class("block")
        .attrs({ value: String(percent), "aria-label": "Context used" })
        .children(
          ProgressTrack(h)
            .class("bg-muted block h-1.5 overflow-hidden rounded-full")
            .children(
              ProgressIndicator(h).class(
                full
                  ? "bg-destructive block h-full rounded-full transition-[width] motion-reduce:transition-none"
                  : "bg-primary block h-full rounded-full transition-[width] motion-reduce:transition-none"
              )
            )
        ),
      h.dl.class("flex flex-col gap-1 text-xs").children(
        parts.map(([label, tokens]) => row(h, label, tokens)),
        h.div.class("mt-1 flex justify-between gap-4 border-t pt-2 font-medium")
          .children(
            h.dt("Total"),
            h.dd.class("tabular-nums").children(
              `${count.format(used)} of ${count.format(options.limit)}`
            )
          )
      )
    )
  )
}
