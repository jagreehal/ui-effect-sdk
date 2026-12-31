import { Icon } from "@/registry/new-york/lib/icon"
import { CheckIcon, ChevronsUpDownIcon } from "@/registry/new-york/lib/icons"
import { MicIcon, MicOffIcon } from "@/registry/new-york/lib/more-icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Button } from "@/registry/new-york/ui/button"
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList
} from "@/registry/new-york/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from "@/registry/new-york/ui/popover"
import { Effect, Schema, Stream } from "effect"
import { Command as UiCommand, Subscription, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

export const Microphone = Schema.Struct({
  deviceId: Schema.String,
  label: Schema.String
})

const Problem = Schema.Literals(["refused", "missing", "busy", "unsupported"])

// The browser hides the names until the page may use the microphone.
const Access = UiSchema.TaggedEnum({
  Hidden: {},
  Asking: {},
  Granted: { microphones: Schema.Array(Microphone) },
  Blocked: { problem: Problem }
})

const problems = {
  refused:
    "This page isn't allowed to use the microphone. Allow it in your browser's site settings, then try again.",
  missing: "No microphone was found. Plug one in and it will show up here.",
  busy: "The microphone couldn't be opened. Another app may be using it.",
  unsupported: "This browser can't list microphones."
} as const

const MicSelectorMessage = UiSchema.TaggedEnum({
  ToggledList: { open: Schema.Boolean },
  ListedMicrophones: { microphones: Schema.Array(Microphone) },
  PressedAllow: {},
  AnsweredPrompt: { microphones: Schema.Array(Microphone) },
  HitProblem: { problem: Problem },
  PickedMicrophone: { deviceId: Schema.String }
})

/** Record from the one chosen with `getUserMedia({ audio: { deviceId: { exact: deviceId } } })`. */
export const MicSelectorEvents = UiSchema.TaggedEnum({
  Chose: { microphone: Microphone }
})

const list = Effect.promise(() => navigator.mediaDevices.enumerateDevices())
  .pipe(
    Effect.map((devices) =>
      devices.flatMap(({ deviceId, kind, label }) =>
        kind === "audioinput" ? [{ deviceId, label }] : []
      )
    )
  )

/** The microphones now, and again each time one comes or goes. It asks for nothing. */
const microphones = Stream.suspend(
  (): Stream.Stream<typeof MicSelectorMessage.Type> => {
    // A page without HTTPS has none.
    if (!("mediaDevices" in navigator)) {
      return Stream.succeed(
        MicSelectorMessage.HitProblem({ problem: "unsupported" })
      )
    }

    return Stream.succeed("now").pipe(
      Stream.concat(
        Stream.fromEventListener(navigator.mediaDevices, "devicechange")
      ),
      Stream.mapEffect(() => list),
      Stream.map((microphones) =>
        MicSelectorMessage.ListedMicrophones({ microphones })
      )
    )
  }
)

const refusals = new Map<string, typeof Problem.Type>([
  ["NotAllowedError", "refused"],
  ["SecurityError", "refused"],
  ["NotFoundError", "missing"]
])

const problemOf = (cause: unknown): typeof Problem.Type =>
  (cause instanceof DOMException ? refusals.get(cause.name) : undefined) ??
    "busy"

/** Shows the browser's prompt. The microphone it opens is closed at once: only the names are wanted. */
const AskForMicrophone = UiCommand.make(
  "AskForMicrophone",
  {},
  () =>
    Effect.acquireUseRelease(
      Effect.tryPromise({
        try: () => navigator.mediaDevices.getUserMedia({ audio: true }),
        catch: problemOf
      }),
      () => list,
      (stream) =>
        Effect.sync(() => {
          for (const track of stream.getTracks()) {
            track.stop()
          }
        })
    ).pipe(
      Effect.map((microphones) =>
        MicSelectorMessage.AnsweredPrompt({ microphones })
      ),
      Effect.catch((error) =>
        Effect.succeed(MicSelectorMessage.HitProblem({ problem: error }))
      )
    )
)

/** `Yeti Microphone (046d:0ab7)` as its name and its USB id. */
const nameOf = (label: string) => {
  const [, name = label, id = ""] =
    /^(.*?)\s*(\([\da-f]{4}:[\da-f]{4}\))$/i.exec(label) ?? []

  return { name, id }
}

/** What a list says: its named microphones, or that there is none. */
const accessOf = (microphones: ReadonlyArray<typeof Microphone.Type>) => {
  const named = microphones.filter(({ label }) => label !== "")

  return named.length > 0
    ? Access.Granted({ microphones: named })
    : Access.Blocked({ problem: "missing" })
}

const microphonesIn = (access: typeof Access.Type) =>
  access._tag === "Granted" ? access.microphones : []

/** Why there's no list yet, and the button that asks for one. */
const accessNotice = (
  h: Html.H<typeof MicSelectorMessage.Type>,
  access: Exclude<typeof Access.Type, { readonly _tag: "Granted" }>
) => {
  const asking = access._tag === "Asking"
  const problem = access._tag === "Blocked" ? access.problem : undefined

  const words = problem === undefined ? "Allow microphone" : "Try again"

  return h.div.key("access").class("flex flex-col items-start gap-2 p-3")
    .children(
      h.p.class("text-muted-foreground flex gap-2 text-sm")
        .attr("role", "status")
        .children(
          problem !== undefined &&
            Icon(h, MicOffIcon, { class: "mt-0.5 size-4 shrink-0" }),
          problem === undefined
            ? "Your browser hides the names of your microphones until you allow this page to use them."
            : problems[problem]
        ),
      problem !== "unsupported" &&
        Button(h, { size: "sm" })
          .attr("aria-disabled", asking ? "true" : undefined)
          .on("click", MicSelectorMessage.PressedAllow())
          .children(asking ? "Waiting for your browser" : words)
    )
}

/**
 * Picks the microphone a recording will use. The list follows the hardware,
 * and the browser is only asked for access when people press for it:
 *
 * `MicSelector(h, { props: { value: model.deviceId }, onEmit: { Chose: ({ microphone }) => Message.ChoseMicrophone({ microphone }) } })`
 *
 * Register its elements once: `import "@ui-sdk/web/popover"` and `import "@ui-sdk/web/command"`.
 */
export const MicSelector = Html.component({
  name: "MicSelector",
  props: Schema.Struct({
    /** The chosen microphone's `deviceId`, or `null`. */
    value: Schema.NullOr(Schema.String),
    class: Schema.optionalKey(Schema.String)
  }),
  model: Schema.Struct({
    open: Schema.Boolean,
    access: Access
  }),
  message: MicSelectorMessage,
  events: MicSelectorEvents
}).make({
  init: () => ({ open: false, access: Access.Hidden() }),
  update: {
    ToggledList: ($, { open }) => $.evolve({ open: () => open }),
    ListedMicrophones: ($, { microphones }) => {
      const { access } = $.model
      const next = accessOf(microphones)

      if (next._tag === "Granted" || access._tag === "Granted") {
        return $.evolve({ access: () => next })
      }

      // One was plugged in, still unnamed: offer to ask again.
      return access._tag === "Blocked" && access.problem === "missing" &&
          microphones.length > 0
        ? $.evolve({ access: () => Access.Hidden() })
        : $.model
    },
    PressedAllow: ($) =>
      $.model.access._tag === "Asking"
        ? $.model
        : $.evolve({ access: () => Access.Asking() }).run(
          AskForMicrophone.make()
        ),
    AnsweredPrompt: ($, { microphones }) =>
      $.evolve({ access: () => accessOf(microphones) }),
    HitProblem: ($, { problem }) =>
      $.evolve({ access: () => Access.Blocked({ problem }) }),
    PickedMicrophone: ($, { deviceId }) => {
      const microphone = microphonesIn($.model.access).find((microphone) =>
        microphone.deviceId === deviceId
      )

      return microphone === undefined
        ? $.model
        : $.evolve({ open: () => false }).emit(
          MicSelectorEvents.Chose({ microphone })
        )
    }
  },
  subscriptions: () => [Subscription.make("microphones", microphones)],
  view: (h, { access, open }) => {
    const chosen = microphonesIn(access).find(({ deviceId }) =>
      deviceId === h.props.value
    )

    return Popover(h).pipe(
      Popover.open(open, (open) => MicSelectorMessage.ToggledList({ open }))
    ).children(
      PopoverTrigger(h)(
        Button(h, {
          variant: "outline",
          class: cn("w-72 max-w-full justify-start", h.props.class)
        }).children(
          Icon(h, MicIcon),
          h.span.class("min-w-0 flex-1 truncate text-start").children(
            chosen === undefined
              ? h.span.class("text-muted-foreground font-normal").children(
                "Select a microphone"
              )
              : nameOf(chosen.label).name
          ),
          Icon(h, ChevronsUpDownIcon, { class: "text-muted-foreground" })
        )
      ),
      PopoverContent(h, { class: "gap-0 p-0" }).attrs({
        "aria-label": "Microphones",
        align: "start"
      }).children(
        access._tag === "Granted"
          ? Command(h)
            .key("list")
            .on(
              "action",
              ({ value }) =>
                MicSelectorMessage.PickedMicrophone({ deviceId: value })
            )
            .children(
              CommandInput(h, { placeholder: "Search microphones" }),
              CommandEmpty(h).children("No microphone has that name."),
              CommandList(h, { class: "p-1" }).children(
                access.microphones.map(({ deviceId, label }) => {
                  const { id, name } = nameOf(label)
                  const current = deviceId === h.props.value

                  return CommandItem(h).key(deviceId).attrs({
                    value: deviceId,
                    label,
                    "aria-current": current ? "true" : undefined
                  }).children(
                    h.span.class("min-w-0 flex-1 truncate").children(
                      name,
                      id !== "" &&
                        h.span.class("text-muted-foreground").children(
                          ` ${id}`
                        )
                    ),
                    current && Icon(h, CheckIcon)
                  )
                })
              )
            )
          : accessNotice(h, access)
      )
    )
  }
})
