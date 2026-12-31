import { cn } from "@/registry/new-york/lib/utils"
import { Button } from "@/registry/new-york/ui/button"
import type { Html } from "effect/ui/html"

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * Short prompts in a row above the message field. It scrolls sideways, or
 * takes more lines with `wrap`:
 * `Suggestions(h).children(prompts.map((text) => Suggestion(h).key(text).on("click", Message.Sent({ text })).children(text)))`.
 */
export const Suggestions = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly wrap?: boolean | undefined } = {}
) =>
  h.div
    .class(
      cn(
        "flex w-full min-w-0 gap-2",
        // The end padding lets the last prompt scroll clear of the fade.
        options.wrap === true
          ? "flex-wrap"
          : "scroll-px-10 overflow-x-auto overscroll-x-contain py-1 ps-1 pe-10 [scrollbar-width:none] ltr:mask-r-from-[calc(100%-2.5rem)] rtl:mask-l-from-[calc(100%-2.5rem)]",
        options.class
      )
    )
    .attrs({ role: "group", "aria-label": "Suggestions" })

/** One prompt. Send its label word for word, so people know what they said. */
export const Suggestion = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  Button(h, { variant: "outline", size: "sm", class: options.class })
