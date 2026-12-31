// Register the elements once, at your app's entry point: import "@ui-sdk/web/avatar"
import { Icon } from "@/registry/new-york/lib/icon"
import { CheckIcon, CopyIcon } from "@/registry/new-york/lib/icons"
import {
  ThumbsDownIcon,
  ThumbsUpIcon
} from "@/registry/new-york/lib/more-icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Avatar, AvatarFallback } from "@/registry/new-york/ui/avatar"
import { Bubble, BubbleContent } from "@/registry/new-york/ui/bubble"
import { Button } from "@/registry/new-york/ui/button"
import { Marker, MarkerContent } from "@/registry/new-york/ui/marker"
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageGroup,
  MessageHeader
} from "@/registry/new-york/ui/message"
import { Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const answer =
  "Low tide is at 14:20. Leave the causeway by 16:00 and you'll cross dry."

const Rating = Schema.Literals(["none", "good", "bad"])

const Copy = Schema.Literals(["idle", "copied", "failed"])

const MessageDemoMessage = UiSchema.TaggedEnum({
  ClickedCopy: {},
  FinishedCopy: { copy: Copy },
  RatedReply: { rating: Rating }
})

const CopyText = Command.make(
  "CopyText",
  { args: { text: Schema.String } },
  ({ text }) =>
    Effect.tryPromise(() => navigator.clipboard.writeText(text)).pipe(
      Effect.as(MessageDemoMessage.FinishedCopy({ copy: "copied" })),
      Effect.orElseSucceed(() =>
        MessageDemoMessage.FinishedCopy({ copy: "failed" })
      )
    )
)

// `switch`: a second press starts the two seconds again.
const ClearCopy = Command.make(
  "ClearCopy",
  { mode: "switch" },
  () =>
    Effect.sleep("2 seconds").pipe(
      Effect.as(MessageDemoMessage.FinishedCopy({ copy: "idle" }))
    )
)

const copyLabels = {
  idle: "Copy",
  copied: "Copied",
  failed: "Couldn't copy: your browser blocked it"
} as const

const Face = <Msg>(
  h: Html.H<Msg>,
  person: { readonly initials: string; readonly class: string }
) =>
  MessageAvatar(h).children(
    Avatar(h).children(
      AvatarFallback(h, {
        class: cn("text-xs font-medium text-white", person.class)
      }).children(person.initials)
    )
  )

const ines = {
  initials: "IR",
  class: "bg-linear-to-br from-rose-600 to-orange-700"
}

const harbor = {
  initials: "HB",
  class: "bg-linear-to-br from-teal-700 to-sky-800"
}

export const MessageDemo = Html.component({
  name: "MessageDemo",
  model: Schema.Struct({ copy: Copy, rating: Rating }),
  message: MessageDemoMessage
}).make({
  init: () => ({ copy: "idle", rating: "none" }),
  update: {
    ClickedCopy: ($) => $.run(CopyText.make({ text: answer })),
    FinishedCopy: ($, { copy }) => {
      const next = $.evolve({ copy: () => copy })

      return copy === "idle" ? next : next.run(ClearCopy.make())
    },
    // One rating at a time: pressing the same one again takes it back.
    RatedReply: ($, { rating }) =>
      $.evolve({ rating: (now) => now === rating ? "none" : rating })
  },
  view: (h, model) => {
    const rate = (rating: "good" | "bad", label: string) =>
      Button(h, {
        variant: "ghost",
        size: "icon-xs",
        class:
          "aria-pressed:text-foreground aria-pressed:[&_svg]:fill-current/25"
      })
        .attrs({
          "aria-label": label,
          "aria-pressed": model.rating === rating ? "true" : "false"
        })
        .on("click", MessageDemoMessage.RatedReply({ rating }))
        .children(Icon(h, rating === "good" ? ThumbsUpIcon : ThumbsDownIcon))

    return h.div.class("flex w-full max-w-md flex-col gap-5").children(
      MessageGroup(h).children(
        Message(h, { align: "end" }).children(
          MessageAvatar(h),
          MessageContent(h).children(
            MessageHeader(h).children("Ines"),
            Bubble(h).children(
              BubbleContent(h).children("I'm walking out to the island today.")
            )
          )
        ),
        Message(h, { align: "end" }).children(
          Face(h, ines),
          MessageContent(h).children(
            Bubble(h).children(
              BubbleContent(h).children("When do I have to head back?")
            ),
            MessageFooter(h).children("Read 09:41")
          )
        )
      ),
      Message(h).children(
        Face(h, harbor),
        MessageContent(h).children(
          MessageHeader(h).children("Harbor bot"),
          Bubble(h, { variant: "muted" }).children(
            BubbleContent(h).children(answer)
          ),
          MessageFooter(h, { class: "px-1" }).children(
            Button(h, { variant: "ghost", size: "icon-xs" })
              .attr("aria-label", "Copy")
              .on("click", MessageDemoMessage.ClickedCopy())
              .children(
                Icon(h, model.copy === "copied" ? CheckIcon : CopyIcon)
              ),
            rate("good", "Good answer"),
            rate("bad", "Bad answer"),
            h.span.class("px-1").attr("role", "status").children(
              model.copy === "idle" ? "" : copyLabels[model.copy]
            )
          )
        )
      ),
      Marker(h).attr("role", "status").children(
        MarkerContent(h, {
          class: "animate-pulse motion-reduce:animate-none"
        }).children("Ines is typing…")
      )
    )
  }
})
