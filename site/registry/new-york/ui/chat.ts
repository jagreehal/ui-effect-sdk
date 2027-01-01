import { cn } from "@/registry/new-york/lib/utils"
import { Bubble, BubbleContent } from "@/registry/new-york/ui/bubble"
import { CodeBlock, CodeBlockContent } from "@/registry/new-york/ui/code-block"
import { Marker, MarkerContent } from "@/registry/new-york/ui/marker"
import { Message, MessageContent } from "@/registry/new-york/ui/message"
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerRoot,
  MessageScrollerViewport
} from "@/registry/new-york/ui/message-scroller"
import {
  PromptInput,
  PromptInputField,
  PromptInputSubmit,
  PromptInputToolbar
} from "@/registry/new-york/ui/prompt-input"
import { Reasoning } from "@/registry/new-york/ui/reasoning"
import { Option, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html, Markdown, MarkdownParser } from "effect/ui/html"

const hasImage = (node: Markdown.Inline): boolean =>
  node._tag === "Image" ||
  ("content" in node && node.content.some(hasImage))

const words = (node: Markdown.Inline): string => {
  if (node._tag === "Image") {
    return node.alt || node.url
  }

  if ("value" in node) {
    return node.value
  }

  return "content" in node ? node.content.map(words).join("") : ""
}

/**
 * An agent's reply, from Markdown. It copes with text that is still arriving,
 * and shows raw HTML as text: `ChatMarkdown(h, turn.text)`.
 * An image is a link, so a reply can't send data anywhere until the reader
 * presses it. To show pictures, remove the `Image` and `Link` views here.
 */
export const ChatMarkdown = <Msg>(h: Html.H<Msg>, text: string) =>
  Markdown.view(
    h,
    MarkdownParser.parseMarkdownLenient(text, { islands: {} }).document,
    {
      views: {
        CodeBlock: (h, { value }) =>
          CodeBlock(h).children(CodeBlockContent(h, { text: value })),
        InlineCode: (h, { value }) =>
          h.code.class("bg-muted rounded px-1 py-0.5 font-mono text-[0.85em]")
            .children(value),
        Image: (h, { alt, url }) =>
          h.a.attrs({
            href: url,
            target: "_blank",
            rel: "noopener noreferrer"
          }).children(alt || url),
        // A linked picture reads as its words: a link can't hold a link.
        Link: (h, link, content) =>
          h.a.attr("href", link.url)
            .attr("title", Option.getOrUndefined(link.title))
            .children(hasImage(link) ? words(link) : content)
      }
    }
  ).class(
    "flex min-w-0 flex-col gap-3 text-sm leading-relaxed wrap-break-word [&_a]:underline [&_a]:underline-offset-4 [&_li]:my-1 [&_ol]:list-decimal [&_ol]:ps-5 [&_ul]:list-disc [&_ul]:ps-5 [&_:is(h1,h2,h3,h4)]:font-medium"
  )

const ChatTurn = Schema.Struct({
  id: Schema.String,
  from: Schema.Literals(["user", "agent"]),
  /** Plain text from the user, Markdown from the agent. */
  text: Schema.String,
  /** What the agent thought first. It folds once `text` starts. */
  reasoning: Schema.optionalKey(Schema.String),
  /** A line under a reply that didn't finish, such as "You stopped this reply." */
  note: Schema.optionalKey(Schema.String)
})

const ChatMessage = UiSchema.TaggedEnum({
  TypedDraft: { draft: Schema.String },
  PressedSend: {},
  ClickedStop: {}
})

/** What the reader did. Your `update` adds the turn, or ends the reply. */
export const ChatEvents = UiSchema.TaggedEnum({
  Sent: { text: Schema.String },
  Stopped: {}
})

/**
 * A conversation with an agent: the turns, and a field at the bottom. The
 * draft is the component's, the turns are your Model's:
 *
 * `Chat(h, { props: { turns: model.turns, status: "ready" }, slots: { empty: h.p("Ask me anything.") }, onEmit: { Sent: ({ text }) => Message.SentPrompt({ text }), Stopped: () => Message.StoppedReply() } })`
 *
 * Register its elements once: `import "@ui-sdk/web/input"`, `import "@ui-sdk/web/textarea"` and `import "@ui-sdk/web/collapsible"`.
 */
export const Chat = Html.component({
  name: "Chat",
  props: Schema.Struct({
    turns: Schema.Array(ChatTurn),
    /** `streaming` turns Send into Stop. The last turn is the one arriving. */
    status: Schema.Literals(["ready", "streaming"]),
    placeholder: Schema.optionalKey(Schema.String),
    class: Schema.optionalKey(Schema.String)
  }),
  model: Schema.Struct({ draft: Schema.String }),
  message: ChatMessage,
  events: ChatEvents,
  slots: ["empty"]
}).make({
  init: () => ({ draft: "" }),
  update: {
    TypedDraft: ($, { draft }) => $.evolve({ draft: () => draft }),
    // A blank draft, or one sent over a reply, stays in the field.
    PressedSend: ($) =>
      $.props.status === "streaming" || $.model.draft.trim() === ""
        ? $.model
        : $.evolve({ draft: () => "" }).emit(
          ChatEvents.Sent({ text: $.model.draft.trim() })
        ),
    ClickedStop: ($) => $.emit(ChatEvents.Stopped())
  },
  view: (h, model) => {
    const { status, turns } = h.props
    const streaming = status === "streaming"

    return h.div.class(
      cn("flex size-full min-h-0 flex-col gap-3", h.props.class)
    ).children(
      h.div.class("min-h-0 flex-1").children(
        MessageScroller(h, {
          props: { sent: turns.filter(({ from }) => from === "user").length },
          view: (scroller) =>
            MessageScrollerRoot(h).children(
              MessageScrollerViewport(h, scroller).children(
                MessageScrollerContent(h, { busy: streaming }).children(
                  turns.length === 0
                    ? h.div.key("empty").class("m-auto").children(h.slots.empty)
                    : turns.map((turn, index) => {
                      const arriving = streaming && index === turns.length - 1

                      return turn.from === "user"
                        ? Message(h, { align: "end" }).key(turn.id).children(
                          MessageContent(h).children(
                            h.span.class("sr-only").children("You said"),
                            Bubble(h, { variant: "muted" }).children(
                              BubbleContent(h, { class: "whitespace-pre-wrap" })
                                .children(turn.text)
                            )
                          )
                        )
                        : Message(h).key(turn.id).children(
                          MessageContent(h).children(
                            h.span.class("sr-only").children("The agent said"),
                            turn.reasoning !== undefined && Reasoning(h, {
                              key: turn.id,
                              props: {
                                text: turn.reasoning,
                                status: arriving && turn.text === ""
                                  ? "thinking"
                                  : "done"
                              }
                            }),
                            ChatMarkdown(h, turn.text),
                            turn.note !== undefined &&
                              Marker(h).children(
                                MarkerContent(h).children(turn.note)
                              )
                          )
                        )
                    })
                )
              ),
              MessageScrollerButton(h, scroller)
            )
        })
      ),
      PromptInput(h).children(
        PromptInputField(h, {
          value: model.draft,
          placeholder: h.props.placeholder ?? "Send a message",
          onChange: (draft) => ChatMessage.TypedDraft({ draft }),
          onSend: ChatMessage.PressedSend()
        }),
        PromptInputToolbar(h).children(
          PromptInputSubmit(h, {
            class: "ms-auto",
            streaming,
            ready: model.draft.trim() !== "",
            onSend: ChatMessage.PressedSend(),
            onStop: ChatMessage.ClickedStop()
          })
        )
      )
    )
  }
})
