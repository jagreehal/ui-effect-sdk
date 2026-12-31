import { Icon } from "@/registry/new-york/lib/icon"
import { ArrowUpIcon, PlusIcon } from "@/registry/new-york/lib/icons"
import { SquareIcon } from "@/registry/new-york/lib/more-icons"
import { cn } from "@/registry/new-york/lib/utils"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  inputGroupControlClass
} from "@/registry/new-york/ui/input-group"
import { Textarea, TextareaControl } from "@/registry/new-york/ui/textarea"
import { Html } from "effect/ui/html"

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * The box where people write to an agent. `onFiles` takes files dropped on it:
 * `PromptInput(h).children(PromptInputField(h, ...), PromptInputToolbar(h).children(PromptInputSubmit(h, ...)))`.
 * Register its elements once: `import "@ui-sdk/web/input"` and `import "@ui-sdk/web/textarea"`.
 */
export const PromptInput = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & {
    readonly onFiles?:
      | ((files: ReadonlyArray<File>) => Msg)
      | undefined
  } = {}
) => {
  const { onFiles } = options
  const group = InputGroup(h, { class: cn("rounded-xl", options.class) })

  return onFiles === undefined
    ? group
    : group.dropTarget({ accepts: ["Files"], dropEffect: "copy" }).on(
      "drop",
      ({ files }) => files.length === 0 ? undefined : onFiles(files)
    )
}

/** A row above the text, for the files that go with it. */
export const PromptInputFiles = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  InputGroupAddon(h, {
    align: "block-start",
    class: cn("flex-wrap", options.class)
  })

/** The field, for `HtmlCommand.focus`, such as after a file is removed. One per component. */
export const PromptInputText = Html.ref("PromptInput.text", "textarea")

/**
 * The text, which your Model holds. Enter sends `onSend` and Shift+Enter
 * starts a new line; an Enter that ends a composed word does neither.
 * `onFiles` takes pasted files, such as a screenshot.
 */
export const PromptInputField = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & {
    readonly value: string
    readonly placeholder: string
    /** Names the field for screen readers. "Message" by default. */
    readonly label?: string | undefined
    readonly onChange: (text: string) => Msg
    readonly onSend: Msg
    readonly onFiles?: ((files: ReadonlyArray<File>) => Msg) | undefined
  }
) =>
  Textarea.text(h, {
    value: options.value,
    onChange: options.onChange,
    input: TextareaControl(h, {
      class: cn(inputGroupControlClass, "max-h-48 min-h-14", options.class)
    })
      .ref(PromptInputText)
      .attrs({
        "aria-label": options.label ?? "Message",
        placeholder: options.placeholder,
        enterkeyhint: "send"
      })
      .on(
        "keydown",
        ({ composing, key, shift }) =>
          key === "Enter" && !shift && !composing ? options.onSend : undefined,
        { preventDefault: true }
      )
      .on(
        "paste",
        ({ files, text }) => {
          // Copied files come with their names as text. Any other text, such
          // as spreadsheet cells and their picture, pastes as text.
          const names = new Set(["", ...files.map((file) => file.name)])

          return files.length > 0 &&
              text.split(/\r?\n|\r/).every((line) => names.has(line))
            ? options.onFiles?.(files)
            : undefined
        },
        { preventDefault: true }
      )
  })

/** The row of controls below the text. Put `ms-auto` on the first one that goes at the end. */
export const PromptInputToolbar = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  InputGroupAddon(h, {
    align: "block-end",
    class: cn("flex-wrap gap-2", options.class)
  })

/** The plus button. Its press runs `HtmlFiles.pick` in your `update`. */
export const PromptInputAttach = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  InputGroupButton(h, {
    variant: "outline",
    size: "icon-sm",
    class: cn("rounded-full", options.class)
  }).attr("aria-label", "Attach files").children(Icon(h, PlusIcon))

/**
 * Send, which is Stop while a reply streams. It stays one button, so focus
 * stays on it. `ready: false` dims it; `update` still refuses a blank prompt.
 */
export const PromptInputSubmit = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & {
    readonly streaming: boolean
    readonly ready: boolean
    readonly onSend: Msg
    readonly onStop: Msg
  }
) =>
  InputGroupButton(h, {
    variant: "default",
    size: "icon-sm",
    class: cn("rounded-full", options.class)
  })
    .attrs({
      "aria-label": options.streaming ? "Stop" : "Send",
      "aria-disabled": options.streaming || options.ready ? undefined : "true"
    })
    .on("click", options.streaming ? options.onStop : options.onSend)
    .children(
      options.streaming
        ? Icon(h, SquareIcon, { class: "size-3 fill-current" })
        : Icon(h, ArrowUpIcon)
    )
