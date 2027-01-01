import { Icon } from "@/registry/new-york/lib/icon"
import {
  BotIcon,
  ChevronDownIcon,
  ExternalLinkIcon,
  MessageCircleIcon,
  SearchIcon,
  SparklesIcon,
  SquareTerminalIcon
} from "@/registry/new-york/lib/icons"
import { AppWindowIcon } from "@/registry/new-york/lib/more-icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Button } from "@/registry/new-york/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  menuItemClass
} from "@/registry/new-york/ui/dropdown-menu"
import type { Html } from "effect/ui/html"

const apps = [
  {
    name: "ChatGPT",
    icon: MessageCircleIcon,
    url: "https://chatgpt.com/",
    key: "prompt"
  },
  {
    name: "Claude",
    icon: SparklesIcon,
    url: "https://claude.ai/new",
    key: "q"
  },
  {
    name: "Cursor",
    icon: SquareTerminalIcon,
    url: "https://cursor.com/link/prompt",
    key: "text"
  },
  { name: "T3 Chat", icon: BotIcon, url: "https://t3.chat/new", key: "q" },
  { name: "Scira", icon: SearchIcon, url: "https://scira.ai/", key: "q" },
  { name: "v0", icon: AppWindowIcon, url: "https://v0.app/", key: "q" }
] as const

/**
 * A menu of AI apps. Each is a link that opens a new chat in a new tab, with
 * `query` typed in: `OpenInChat(h, { query: "How do I ...?" })`.
 * Nothing is sent until someone picks an app.
 * Register its elements once: `import "@ui-sdk/web/menu"`.
 */
export const OpenInChat = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly query: string
    readonly disabled?: boolean | undefined
    readonly class?: string | undefined
  }
) =>
  DropdownMenu(h).children(
    DropdownMenuTrigger(h)(
      Button(h, { variant: "outline", class: options.class })
        .disabled(options.disabled === true)
        .children("Open in chat", Icon(h, ChevronDownIcon))
    ),
    DropdownMenuContent(h, { class: "w-52" }).children(
      apps.map(({ icon, key, name, url }) =>
        // The link is the menu item: ui-sdk hands its role to the child.
        DropdownMenuItem(h, { class: "contents" })
          .key(name)
          .attrs({ "as-child": "", label: `Open in ${name}` })
          .children(
            h.a
              .class(cn(menuItemClass, "cursor-pointer"))
              .attrs({
                href: `${url}?${new URLSearchParams({ [key]: options.query })}`,
                target: "_blank",
                rel: "noopener noreferrer"
              })
              .children(
                Icon(h, icon),
                `Open in ${name}`,
                h.span.class("sr-only").children(" (opens in a new tab)"),
                Icon(h, ExternalLinkIcon, {
                  class: "text-muted-foreground ms-auto size-3.5"
                })
              )
          )
      )
    )
  )
