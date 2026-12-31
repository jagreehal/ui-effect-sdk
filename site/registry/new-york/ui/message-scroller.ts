// MIT License, Copyright (c) 2026 Shadcn Labs.
import { Icon } from "@/registry/new-york/lib/icon"
import { ArrowDownIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { buttonClass } from "@/registry/new-york/ui/button"
import { Effect, Queue, Schema, Stream } from "effect"
import { Component, Mount, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"

const MessageScrollerMessage = UiSchema.TaggedEnum({
  MovedView: { atEnd: Schema.Boolean },
  ClickedJump: {}
})

const Viewport = Html.ref("MessageScroller.viewport", "div")

/** How close to the end counts as being there, in px. */
const EDGE = 8

/** How far the view is from the end, in px. */
const gapOf = (viewport: HTMLElement) =>
  viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight

/**
 * Keeps the view at the end while the content grows, as long as the reader is
 * there, and reports when they leave it or come back.
 */
const FollowEnd = Mount.makeStream(
  "MessageScroller.FollowEnd",
  { args: { sent: Schema.Number, jumps: Schema.Number } },
  (viewport: HTMLElement, _args, changes) =>
    Stream.callback<boolean>(Effect.fnUntraced(function*(queue) {
      let following = true
      let top = 0
      let reported = true

      const report = () => {
        top = viewport.scrollTop

        const atEnd = gapOf(viewport) <= EDGE

        if (atEnd !== reported) {
          reported = atEnd
          Queue.offerUnsafe(queue, atEnd)
        }
      }

      const settle = () => {
        if (following) {
          viewport.scrollTop = viewport.scrollHeight
        }

        report()
      }

      // Scrolling up stops the following, unless the content shrank under the
      // reader. Being short of the end keeps it: the content may have grown.
      const onScroll = () => {
        following = viewport.scrollTop < top
          ? gapOf(viewport) <= 1
          : following || gapOf(viewport) <= EDGE
        report()
      }

      yield* Effect.acquireRelease(
        Effect.sync(() => {
          const observer = new ResizeObserver(settle)

          observer.observe(viewport)

          for (const child of viewport.children) {
            observer.observe(child)
          }

          viewport.addEventListener("scroll", onScroll, { passive: true })

          return () => {
            observer.disconnect()
            viewport.removeEventListener("scroll", onScroll)
          }
        }),
        (detach) => Effect.sync(detach)
      )

      // The reader sent something or pressed the button.
      yield* Stream.runForEach(changes, () =>
        Effect.sync(() => {
          following = true
          settle()
        })).pipe(Effect.forkScoped)
    }))
)

/**
 * A conversation that follows its newest message while the reader is at the
 * end, stays put once they scroll up, and shows a button back.
 *
 * `MessageScroller(h, { props: { sent: model.sent }, view: (scroller) => MessageScrollerRoot(h).children(MessageScrollerViewport(h, scroller).children(MessageScrollerContent(h).children(...)), MessageScrollerButton(h, scroller)) })`
 */
export const MessageScroller = Html.component({
  name: "MessageScroller",
  props: Schema.Struct({
    /** How many messages the reader has sent. A new one takes the view to the end. */
    sent: Schema.optionalKey(Schema.Number)
  }),
  model: Schema.Struct({ atEnd: Schema.Boolean, jumps: Schema.Number }),
  message: MessageScrollerMessage
}).make({
  init: () => ({ atEnd: true, jumps: 0 }),
  update: {
    MovedView: ($, { atEnd }) => $.evolve({ atEnd: () => atEnd }),
    // The button leaves the tab order at the end, so focus goes to the text.
    ClickedJump: ($) =>
      $.evolve({ jumps: (jumps) => jumps + 1 }).run(
        HtmlCommand.focus(Viewport, () => Component.noop)
      )
  },
  parts: (p, model) => ({
    atEnd: model.atEnd,
    viewport: p.part(
      "div",
      (b) =>
        b.ref(Viewport).onMount(
          FollowEnd({ sent: p.props.sent ?? 0, jumps: model.jumps }).pipe(
            Mount.map((atEnd) => MessageScrollerMessage.MovedView({ atEnd }))
          )
        )
    ),
    button: p.part("button", (b) =>
      b
        .attrs({ type: "button", inert: model.atEnd ? "" : undefined })
        .on("click", MessageScrollerMessage.ClickedJump()))
  })
})

export type MessageScrollerParts = Component.Headless.Parts<
  typeof MessageScroller
>

interface ClassOption {
  readonly class?: string | undefined
}

/** The frame. Its parent sets the height. */
export const MessageScrollerRoot = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.div.class(
    cn(
      "relative flex size-full min-h-0 flex-col overflow-hidden",
      options.class
    )
  ).attr("data-slot", "message-scroller")

/** What scrolls. It takes focus, so the arrow keys, Page Up, Home and End work. */
export const MessageScrollerViewport = <Msg>(
  h: Html.H<Msg>,
  scroller: MessageScrollerParts,
  options: ClassOption = {}
) =>
  scroller.viewport(
    h.div.class(
      cn(
        "focus-visible:ring-ring/50 size-full min-h-0 min-w-0 overflow-y-auto overscroll-contain rounded-[inherit] outline-none [scrollbar-width:thin] focus-visible:ring-3 focus-visible:ring-inset",
        !scroller.atEnd && "mask-b-from-[calc(100%-3rem)]",
        options.class
      )
    )
  ).attrs({ role: "region", tabindex: "0", "aria-label": "Messages" })

/** The messages, read out as they are added. `busy` holds that back while a reply streams. */
export const MessageScrollerContent = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly busy?: boolean | undefined } = {}
) =>
  h.div.class(cn("flex min-h-full flex-col gap-6 p-4", options.class)).attrs({
    role: "log",
    "aria-busy": options.busy === true ? "true" : "false"
  })

/** Back to the newest message. It shows while the reader is away from it. */
export const MessageScrollerButton = <Msg>(
  h: Html.H<Msg>,
  scroller: MessageScrollerParts,
  options: ClassOption = {}
) =>
  scroller.button(
    h.button.class(
      buttonClass({
        variant: "outline",
        size: "icon-sm",
        class: cn(
          "bg-background dark:bg-background dark:hover:bg-muted absolute inset-x-0 bottom-3 mx-auto rounded-full shadow-sm transition-[translate,opacity] duration-200 inert:translate-y-2 inert:opacity-0 motion-reduce:transition-none",
          options.class
        )
      })
    )
  ).attr("aria-label", "Jump to latest").children(Icon(h, ArrowDownIcon))
