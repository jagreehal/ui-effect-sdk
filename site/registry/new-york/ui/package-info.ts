import type { IconData } from "@/registry/new-york/lib/icon"
import { Icon } from "@/registry/new-york/lib/icon"
import {
  ArrowRightIcon,
  MinusIcon,
  PlusIcon
} from "@/registry/new-york/lib/icons"
import { PackageIcon } from "@/registry/new-york/lib/more-icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Badge } from "@/registry/new-york/ui/badge"
import type { Html } from "effect/ui/html"

interface ClassOption {
  readonly class?: string | undefined
}

/** One dependency's change: `PackageInfo(h).children(PackageInfoHeader(h, { name: "vite", change: "major" }), PackageInfoVersion(h, { from: "7.3.0", to: "8.0.0" }))`. */
export const PackageInfo = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.article.class(
    cn(
      "bg-card text-card-foreground flex w-full min-w-0 flex-col gap-2 rounded-xl border p-4 text-sm",
      options.class
    )
  )

const changes: Record<
  "major" | "minor" | "patch" | "added" | "removed",
  { readonly word: string; readonly icon: IconData; readonly class: string }
> = {
  major: {
    word: "Major",
    icon: ArrowRightIcon,
    class: "bg-destructive/10 text-destructive dark:bg-destructive/20"
  },
  minor: {
    word: "Minor",
    icon: ArrowRightIcon,
    class: "bg-amber-500/15 text-amber-800 dark:text-amber-300"
  },
  patch: {
    word: "Patch",
    icon: ArrowRightIcon,
    class: "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300"
  },
  added: {
    word: "Added",
    icon: PlusIcon,
    class: "bg-sky-500/15 text-sky-800 dark:text-sky-300"
  },
  removed: {
    word: "Removed",
    icon: MinusIcon,
    class: "bg-secondary text-secondary-foreground"
  }
}

/** The package's name, and what kind of change it is. */
export const PackageInfoHeader = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly name: string
    readonly change?: keyof typeof changes | undefined
  }
) => {
  const change = options.change === undefined
    ? undefined
    : changes[options.change]

  return h.div.class("flex min-w-0 items-center gap-2").children(
    Icon(h, PackageIcon, { class: "text-muted-foreground size-4 shrink-0" }),
    h.h3.class("me-auto truncate font-mono").children(options.name),
    change !== undefined &&
      Badge(h, { class: change.class }).children(
        Icon(h, change.icon, { class: "rtl:rotate-180" }),
        change.word
      )
  )
}

/** The version, or both of them. */
export const PackageInfoVersion = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly from?: string | undefined
    readonly to?: string | undefined
  }
) =>
  h.p.class("text-muted-foreground flex items-center gap-2 font-mono").children(
    options.from,
    options.from !== undefined && options.to !== undefined &&
      h.span.children(
        Icon(h, ArrowRightIcon, { class: "size-3.5 rtl:rotate-180" }),
        h.span.class("sr-only").children("to")
      ),
    options.to !== undefined &&
      h.span.class("text-foreground").children(options.to)
  )

export const PackageInfoDescription = <Msg>(h: Html.H<Msg>) =>
  h.p.class("text-muted-foreground leading-relaxed")

/** The packages it brings along: `PackageInfoDependencies(h, { "rolldown": "^1.2.0" })`. */
export const PackageInfoDependencies = <Msg>(
  h: Html.H<Msg>,
  dependencies: Readonly<Record<string, string>>
) =>
  h.div.class("mt-1 border-t pt-3").children(
    h.p.class("text-muted-foreground mb-2 text-xs font-medium").children(
      "Dependencies"
    ),
    h.ul.class("flex flex-col gap-1.5 font-mono text-xs").children(
      Object.entries(dependencies).map(([name, range]) =>
        h.li.key(name).class("flex justify-between gap-4").children(
          h.span.class("text-muted-foreground truncate").children(name),
          h.span.class("shrink-0").children(range)
        )
      )
    )
  )
