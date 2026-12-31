import { Icon } from "@/registry/new-york/lib/icon"
import { XIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import type { ButtonOptions } from "@/registry/new-york/ui/button"
import { Button } from "@/registry/new-york/ui/button"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html, HtmlSubscription } from "effect/ui/html"
import { Toolbar, ToolbarButton, ToolbarSeparator } from "ui-effect-sdk/toolbar"

const ActionBarMessage = UiSchema.TaggedEnum({ PressedClose: {} })

/** `Closed` asks the parent to drop the selection, by the close button or Escape. */
export const ActionBarEvents = UiSchema.TaggedEnum({ Closed: {} })

/** One action: `ActionBarButton(h).on("click", Message.ClickedArchive()).children("Archive")`. */
export const ActionBarButton = <Msg>(
  h: Html.H<Msg>,
  options: ButtonOptions = {}
) => Button(h, {
  ...options,
  variant: options.variant ?? "outline",
  size: options.size ?? "sm"
})

/**
 * Actions for a selection, over the bottom of the page. The parent's Model says when it shows:
 * `ActionBar(h, { props: { open: count > 0, label: "2 selected" }, slots: { actions: [ActionBarButton(h)...] }, onEmit: { Closed: () => Message.ClearedSelection() } })`.
 * When it closes, focus what the actions were about, as focus in the bar goes with it.
 * Wrap each action in `ToolbarButton(h)(...)` to put it under the arrow keys.
 * Register its elements once: `import "@ui-sdk/web/toolbar"`.
 */
export const ActionBar = Html.component({
  name: "ActionBar",
  props: Schema.Struct({
    open: Schema.Boolean,
    /** Names the bar, and tells people what the actions apply to. */
    label: Schema.String,
    class: Schema.optionalKey(Schema.String)
  }),
  model: Schema.Struct({}),
  message: ActionBarMessage,
  events: ActionBarEvents,
  slots: ["actions"]
}).make({
  init: () => ({}),
  update: { PressedClose: ($) => $.emit(ActionBarEvents.Closed()) },
  subscriptions: ({ props }) => [
    props.open &&
    HtmlSubscription.onDocument(
      "keydown",
      // Escape closes an open popup or dialog first.
      ({ defaultPrevented, key, modal }) =>
        key === "Escape" && !defaultPrevented && !modal
          ? ActionBarMessage.PressedClose()
          : undefined
    )
  ],
  view: (h) => {
    const { label, open } = h.props

    return h.div
      .popover("manual", open)
      .class(
        cn(
          "bg-popover text-popover-foreground fixed inset-auto inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] mx-auto my-0 w-fit max-w-[calc(100vw-1rem)] rounded-xl border p-1.5 shadow-lg transition-[opacity,translate] duration-200 ease-out starting:translate-y-4 starting:opacity-0 motion-reduce:transition-none",
          h.props.class
        )
      )
      .children(
        Toolbar(h)
          .class("flex flex-wrap items-center gap-1.5")
          .attr("aria-label", `Actions, ${label}`)
          .children(
            h.span
              .class("ps-2 pe-1 text-sm font-medium tabular-nums")
              .attr("role", "status")
              .children(label),
            ToolbarSeparator(h).class("bg-border block h-5 w-px"),
            h.slots.actions,
            ToolbarButton(h)(
              Button(h, { variant: "ghost", size: "icon-sm" })
                .attr("aria-label", "Clear selection")
                .on("click", ActionBarMessage.PressedClose())
                .children(Icon(h, XIcon))
            )
          )
      )
  }
})

export { ToolbarButton }
