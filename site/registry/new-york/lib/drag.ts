import type { Html } from "effect/ui/html"

type Handler<Msg> = (event: Html.PointerPayload) => Msg | undefined

/**
 * Drags `element` with a finger, a pen or the main mouse button, wherever the
 * pointer goes. `move` runs while `active`, and `cancel` is `release` unless you give one:
 * `onDrag(h.div, { active: model.drag !== null, press, move, release })`.
 */
export const onDrag = <Msg, R, Node, Tag extends string>(
  element: Html.Element<Msg, R, Html.Events, Node, Tag>,
  { active, cancel, move, press, release }: {
    readonly active: boolean
    readonly press: Handler<NoInfer<Msg>>
    readonly move: Handler<NoInfer<Msg>>
    readonly release: Handler<NoInfer<Msg>>
    readonly cancel?: Handler<NoInfer<Msg>> | undefined
  }
): Html.Element<Msg, R, Html.Events, Node, Tag> =>
  element
    .on(
      "pointerdown",
      (event) => event.button === 0 ? press(event) : undefined,
      { capturePointer: true }
    )
    .on("pointermove", (event) => active ? move(event) : undefined)
    .on("pointerup", release)
    .on("pointercancel", cancel ?? release)
