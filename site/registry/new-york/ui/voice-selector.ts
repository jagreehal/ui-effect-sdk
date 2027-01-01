import { Icon } from "@/registry/new-york/lib/icon"
import { CheckIcon, ChevronsUpDownIcon } from "@/registry/new-york/lib/icons"
import { PauseIcon, PlayIcon } from "@/registry/new-york/lib/more-icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Badge } from "@/registry/new-york/ui/badge"
import { Button } from "@/registry/new-york/ui/button"
import {
  Command,
  CommandDialogContent,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList
} from "@/registry/new-york/ui/command"
import {
  Dialog,
  DialogBackdrop,
  DialogTrigger
} from "@/registry/new-york/ui/dialog"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

export const Voice = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  description: Schema.String,
  /** Shown beside the name, and searched: an accent, an age. */
  traits: Schema.Array(Schema.String)
})

const VoiceSelectorMessage = UiSchema.TaggedEnum({
  ToggledList: { open: Schema.Boolean },
  PickedVoice: { id: Schema.String },
  ClickedSample: { id: Schema.String }
})

/**
 * It plays no sound itself. On `ToggledSample`, start or stop that voice's
 * sample, and on `Closed` stop any that's playing.
 */
export const VoiceSelectorEvents = UiSchema.TaggedEnum({
  Chose: { id: Schema.String },
  ToggledSample: { id: Schema.String },
  Closed: {}
})

/**
 * Picks a text-to-speech voice from a dialog people can search:
 *
 * `VoiceSelector(h, { props: { voices, value: model.voice, playing: model.playing }, onEmit: { Chose: ({ id }) => Message.ChoseVoice({ id }), ToggledSample: ({ id }) => Message.ToggledSample({ id }), Closed: () => Message.ClosedVoices() } })`
 *
 * Register its elements once: `import "@ui-sdk/web/dialog"` and `import "@ui-sdk/web/command"`.
 */
export const VoiceSelector = Html.component({
  name: "VoiceSelector",
  props: Schema.Struct({
    voices: Schema.Array(Voice),
    /** The chosen voice's `id`, or `null`. */
    value: Schema.NullOr(Schema.String),
    /** The `id` of the voice whose sample is playing, or `null`. */
    playing: Schema.NullOr(Schema.String),
    class: Schema.optionalKey(Schema.String)
  }),
  model: Schema.Struct({ open: Schema.Boolean }),
  message: VoiceSelectorMessage,
  events: VoiceSelectorEvents
}).make({
  init: () => ({ open: false }),
  update: {
    ToggledList: ($, { open }) => {
      const next = $.evolve({ open: () => open })

      return open ? next : next.emit(VoiceSelectorEvents.Closed())
    },
    PickedVoice: ($, { id }) =>
      $.evolve({ open: () => false }).emit(
        VoiceSelectorEvents.Closed(),
        VoiceSelectorEvents.Chose({ id })
      ),
    ClickedSample: ($, { id }) =>
      $.emit(VoiceSelectorEvents.ToggledSample({ id }))
  },
  view: (h, { open }) => {
    const { playing, value, voices } = h.props

    return Dialog(h).pipe(
      Dialog.open(open, (open) => VoiceSelectorMessage.ToggledList({ open }))
    ).children(
      DialogTrigger(h)(
        Button(h, {
          variant: "outline",
          class: cn("w-64 max-w-full justify-between", h.props.class)
        }).children(
          h.span.class("truncate").children(
            voices.find(({ id }) => id === value)?.name ?? "Select a voice"
          ),
          Icon(h, ChevronsUpDownIcon, { class: "text-muted-foreground" })
        )
      ),
      DialogBackdrop(h),
      CommandDialogContent(
        h,
        "Voices",
        Command(h)
          .on(
            "action",
            ({ value }) => VoiceSelectorMessage.PickedVoice({ id: value })
          )
          .children(
            CommandInput(h, { placeholder: "Search voices" }),
            CommandEmpty(h).children("No voice matches."),
            CommandList(h, { class: "p-1" }).children(
              voices.map(({ description, id, name, traits }) =>
                CommandItem(h, { class: "gap-3" }).key(id).attrs({
                  value: id,
                  label: name,
                  keywords: [description, ...traits].join(" "),
                  "aria-current": id === value ? "true" : undefined
                }).children(
                  Button(h, { variant: "outline", size: "icon-sm" })
                    .attr(
                      "aria-label",
                      playing === id
                        ? `Stop ${name}'s sample`
                        : `Play ${name}'s sample`
                    )
                    // Its own click handler, so a press here doesn't pick the voice.
                    .on(
                      "click",
                      VoiceSelectorMessage.ClickedSample({ id }),
                      { preventDefault: true }
                    )
                    .children(
                      Icon(h, playing === id ? PauseIcon : PlayIcon, {
                        class: "size-3 fill-current"
                      })
                    ),
                  h.span.class("flex min-w-0 flex-1 flex-col").children(
                    h.span.class("truncate font-medium").children(name),
                    h.span.class("text-muted-foreground truncate text-xs")
                      .children(description)
                  ),
                  ...traits.map((trait) =>
                    Badge(h, { variant: "outline" }).key(trait).children(
                      trait
                    )
                  ),
                  Icon(h, CheckIcon, {
                    class: id === value ? undefined : "invisible"
                  })
                )
              )
            )
          )
      )
    )
  }
})
