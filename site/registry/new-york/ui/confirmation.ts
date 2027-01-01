import { Icon } from "@/registry/new-york/lib/icon"
import { TerminalIcon } from "@/registry/new-york/lib/icons"
import { Button } from "@/registry/new-york/ui/button"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle
} from "@/registry/new-york/ui/item"
import { Html } from "effect/ui/html"

/**
 * The Deny button. Focus it when the question appears, so a screen reader
 * reads the question and a stray Enter approves nothing:
 * `$.run(HtmlCommand.focus(ConfirmationDeny, () => Component.noop))`.
 */
export const ConfirmationDeny = Html.ref("Confirmation.deny", "button")

/**
 * The question an agent asks before a risky call runs. Say the exact call:
 * `Confirmation(h, { title: "Run rm -rf dist?", description: "It runs in this project.", onDeny: Message.DeniedCommand(), onApprove: Message.ApprovedCommand() })`.
 * Ask one question at a time: they share the `ConfirmationDeny` ref.
 */
export const Confirmation = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly title: string
    readonly description: string
    readonly onDeny: Msg
    readonly onApprove: Msg
    readonly class?: string | undefined
  }
) =>
  Item(h, { variant: "outline", class: options.class })
    .attrs({ role: "group", "aria-label": options.title })
    .children(
      ItemMedia(h, { variant: "icon" }).children(Icon(h, TerminalIcon)),
      ItemContent(h, { class: "min-w-40" }).children(
        ItemTitle(h, { class: "line-clamp-none wrap-anywhere" }).children(
          options.title
        ),
        ItemDescription(h, { class: "line-clamp-none" }).children(
          options.description
        )
      ),
      ItemActions(h, { class: "ms-auto" }).children(
        Button(h, { variant: "outline", size: "sm" })
          .ref(ConfirmationDeny)
          .on("click", options.onDeny)
          .children("Deny"),
        Button(h, { size: "sm" })
          .on("click", options.onApprove)
          .children("Approve")
      )
    )
