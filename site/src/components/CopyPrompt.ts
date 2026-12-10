// Adapted from shadcn-effect (MIT, Copyright (c) 2026 Shadcn Labs); see LICENSE-THIRD-PARTY.md.
import { buttonClass } from "#site/lib/button"
import { Icon } from "#site/lib/icon"
import { CheckIcon, SparklesIcon } from "#site/lib/icons"
import { fileHref } from "#site/routes"
import { Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

/** A prompt that teaches a coding agent to build on ui-effect-sdk. */
export const agentPrompt = (origin: string): string =>
  [
    "Build this app's UI on ui-effect-sdk, the glue between Effect UI and ui-sdk.",
    `Read ${origin}${
      fileHref("llms-full.txt")
    } first: the guides and all 56 component references.`,
    "Install: pnpm add effect@^4.2.1 @ui-sdk/web@0.1.0-beta.24 @ui-sdk/core@0.1.0-beta.24 ui-effect-sdk",
    "Register each element once at the entry point: import \"@ui-sdk/web/<entry>\". With server rendering, import them after HtmlHydrate.hydrate starts.",
    "Bind keys with the combinators and keep the state in the Model: Switch(h).pipe(Switch.checked(model.on, (on, { source }) => Msg.Toggled({ on, source }))).children(SwitchThumb(h)).",
    "update decides each change. Return the Model unchanged to refuse one. A change from ui-sdk's agent bridge arrives with source \"agent\".",
    "Style the elements with CSS or Tailwind on their data-* hooks, listed under Styling hooks in docs/components/<entry>.md.",
    "Build new components by composing the bindings. Leave keyboard, focus, ARIA and popups to ui-sdk.",
    `For a styled component in the app's look, follow the skill's compose-component recipe (node_modules/ui-effect-sdk/skills/ui-effect-sdk/references/compose-component.md): one file per entry that re-exports the binding and exports styled parts taking (h, { class }). Copy the shape of ${origin}${
      fileHref("r/tree.json")
    }.`,
    "For a widget ui-sdk doesn't ship, like a stepper or a transfer list, follow create-widget.md in the same folder: a primitive with @ui-sdk/core, its custom elements, then a binding with controlled or decoded."
  ].join("\n")

const CopyPromptMessage = UiSchema.TaggedEnum({
  ClickedCopy: {},
  SucceededCopy: {},
  ClearedCopied: {}
})

const CopyPromptText = Command.make(
  "CopyAgentPrompt",
  {},
  () =>
    Effect.tryPromise(() =>
      navigator.clipboard.writeText(agentPrompt(location.origin))
    ).pipe(
      Effect.as(CopyPromptMessage.SucceededCopy()),
      Effect.orElseSucceed(() => CopyPromptMessage.ClearedCopied())
    )
)

const ClearCopied = Command.make(
  "ClearCopiedPrompt",
  {},
  () =>
    Effect.sleep("2 seconds").pipe(Effect.as(CopyPromptMessage.ClearedCopied()))
)

/** Copies `agentPrompt` for the reader's coding agent. */
export const CopyPromptButton = Html.component({
  name: "CopyPromptButton",
  props: Schema.Struct({
    size: Schema.optionalKey(Schema.Literals(["sm", "lg"]))
  }),
  model: Schema.Struct({ copied: Schema.Boolean }),
  message: CopyPromptMessage
}).make({
  init: () => ({ copied: false }),
  update: {
    ClickedCopy: ($) => $.run(CopyPromptText.make()),
    SucceededCopy: ($) => $.evolve({ copied: true }).run(ClearCopied.make()),
    ClearedCopied: ($) => $.evolve({ copied: false })
  },
  view: (h, model) =>
    h.button
      .class(buttonClass({ variant: "outline", size: h.props.size ?? "lg" }))
      .attrs({ type: "button", "data-testid": "copy-prompt" })
      .on("click", CopyPromptMessage.ClickedCopy())
      .children(
        Icon(h, model.copied ? CheckIcon : SparklesIcon),
        h.span.attr("aria-live", "polite").children(
          model.copied ? "Copied" : "Copy prompt for your agent"
        )
      )
})
