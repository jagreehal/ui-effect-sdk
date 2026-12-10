// Adapted from shadcn-effect (MIT, Copyright (c) 2026 Shadcn Labs); see LICENSE-THIRD-PARTY.md.
import { Wordmark } from "#site/components/Brand"
import { ghostIconSm, ghostSm } from "#site/components/chrome"
import type { NavLink } from "#site/components/DocsLayout"
import { docsComponents, docsSections } from "#site/components/DocsLayout"
import { SearchMenu } from "#site/components/SearchMenu"
import { Icon } from "#site/lib/icon"
import { MoonIcon, SunIcon } from "#site/lib/icons"
import { cn } from "#site/lib/utils"
import type { AppRoute } from "#site/routes"
import { componentsHref, docHref, fileHref, homeHref } from "#site/routes"
import { Effect, Schema } from "effect"
import type { View } from "effect/ui"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const THEME_COLORS = { light: "#ffffff", dark: "#0a0a0a" } as const

const ThemeToggleMessage = UiSchema.TaggedEnum({ ClickedThemeToggle: {} })

// The mode lives on `<html>` and in localStorage, where the inline script in
// `index.html` reads it before the first paint. The icons follow `.dark`.
const ToggleMode = Command.make("ToggleMode", {}, () =>
  Effect.sync(() => {
    const dark = document.documentElement.classList.toggle("dark")
    localStorage.setItem("theme", dark ? "dark" : "light")
    document.querySelector("meta[name=\"theme-color\"]")?.setAttribute(
      "content",
      dark ? THEME_COLORS.dark : THEME_COLORS.light
    )
  }))

export const ThemeToggle = Html.component({
  name: "ThemeToggle",
  model: Schema.Struct({}),
  message: ThemeToggleMessage
}).make({
  init: () => ({}),
  update: {
    ClickedThemeToggle: ($) => $.run(ToggleMode.make().pipe(Command.asNoop))
  },
  view: (h) =>
    h.button
      .class(ghostIconSm)
      .attrs({ type: "button", "aria-label": "Toggle dark mode" })
      .on("click", ThemeToggleMessage.ClickedThemeToggle())
      .children(
        Icon(h, SunIcon, { class: "hidden size-4 dark:block" }),
        Icon(h, MoonIcon, { class: "size-4 dark:hidden" })
      )
})

const navLink = <Msg>(
  h: Html.H<Msg>,
  link: NavLink,
  active: boolean
): View.Content<Msg> =>
  h.a.class(ghostSm, active ? "text-primary" : "text-foreground/80").attr(
    "href",
    link.href
  ).children(link.title)

/** The page's footer. */
export const SiteFooter = <Msg>(h: Html.H<Msg>): View.Content<Msg> =>
  h.footer.class("border-t border-dashed").children(
    h.div.class(
      "text-muted-foreground mx-auto flex h-(--footer-height) max-w-screen-2xl items-center justify-center px-6 text-center text-xs leading-loose sm:text-sm [&_a]:font-medium [&_a]:underline [&_a]:underline-offset-4"
    ).children(
      h.p.children(
        "Built with ",
        h.a.attrs({
          href: "https://ui.effect.website",
          target: "_blank",
          rel: "noreferrer"
        }).children("Effect UI"),
        " and ",
        h.a.attrs({
          href: "https://github.com/vercel-labs/ui",
          target: "_blank",
          rel: "noreferrer"
        }).children("ui-sdk"),
        ". An independent project. Not affiliated with Effect or Vercel."
      )
    )
  )

const mobileMenu: ReadonlyArray<NavLink> = [
  { title: "Home", href: homeHref },
  { title: "Docs", href: docHref("introduction") },
  { title: "Components", href: componentsHref }
]

const MobileNavGroup = <Msg>(
  h: Html.H<Msg>,
  title: string,
  links: ReadonlyArray<NavLink>
) =>
  h.div.key(title).class("flex flex-col gap-4").children(
    h.div.class("text-muted-foreground text-sm font-medium").children(title),
    h.div.class("flex flex-col gap-3").children(
      links.map((link) =>
        h.a.key(link.href).class("text-2xl font-medium").attr("href", link.href)
          .children(link.title)
      )
    )
  )

const bar =
  "bg-foreground absolute left-0 block h-0.5 w-4 transition-[top,rotate] duration-100 group-has-[:popover-open]:top-[0.4rem]"

/**
 * The small-screen menu, as on shadcn-remix: Menu, Sections and Components
 * filling the page under the header. It is a native popover, so it opens
 * before the page hydrates, and every link loads a new page, which closes it.
 * The two bars turn into a cross while it's open.
 */
const MobileNav = <Msg>(h: Html.H<Msg>) =>
  h.div.class("group mr-2 flex items-center lg:hidden").children(
    h.button
      .class(
        "relative flex h-8 touch-manipulation items-center justify-start gap-2.5 rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 pointer-coarse:after:absolute pointer-coarse:after:-inset-2"
      )
      .attrs({
        type: "button",
        popovertarget: "mobile-nav",
        "aria-label": "Toggle Menu"
      })
      .children(
        h.span.class("relative flex h-8 w-4 items-center justify-center")
          .children(
            h.span.class("relative size-4").children(
              h.span.class(bar, "top-1 group-has-[:popover-open]:-rotate-45"),
              h.span.class(bar, "top-2.5 group-has-[:popover-open]:rotate-45")
            )
          )
      ),
    h.div
      .class(
        "bg-background/90 text-foreground fixed inset-0 top-14 m-0 h-[calc(100svh-3.5rem)] w-full max-w-none overflow-y-auto border-0 p-0 backdrop-blur-sm [scrollbar-width:none]"
      )
      .attrs({ id: "mobile-nav", popover: "auto", "aria-label": "Menu" })
      .children(
        h.div.class("flex flex-col gap-12 p-6").children(
          MobileNavGroup(h, "Menu", mobileMenu),
          MobileNavGroup(h, "Sections", docsSections),
          MobileNavGroup(h, "Components", docsComponents)
        )
      )
  )

export const SiteHeader = <Msg>(
  h: Html.H<Msg>,
  route: AppRoute
): View.Content<Msg> =>
  h.header.class(
    "bg-background/95 supports-backdrop-filter:bg-background/80 sticky top-0 z-50 w-full backdrop-blur"
  ).children(
    h.div.class(
      "relative mx-auto flex h-14 w-full max-w-screen-2xl items-center gap-2 px-4 sm:px-6"
    ).children(
      MobileNav(h),
      h.a
        .class(
          "mr-3 flex items-center gap-2 rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        )
        .attrs({ href: homeHref, "aria-label": "ui-effect-sdk home" })
        .children(Wordmark(h)),
      h.nav.class("hidden items-center gap-0.5 lg:flex").attr(
        "aria-label",
        "Main"
      ).children(
        navLink(
          h,
          { title: "Docs", href: docHref("introduction") },
          route._tag === "Doc"
        ),
        navLink(
          h,
          { title: "Components", href: componentsHref },
          route._tag === "Components" || route._tag === "Component"
        )
      ),
      h.div.class(
        "ml-auto flex items-center gap-1 md:flex-1 md:justify-end md:gap-2"
      ).children(
        h.div.class("flex w-full flex-1 md:w-auto md:flex-none")
          .children(SearchMenu(h, {})),
        h.a.class(cn(ghostSm, "hidden text-foreground/80 sm:inline-flex")).attr(
          "href",
          fileHref("llms.txt")
        ).children("llms.txt"),
        ThemeToggle(h, {})
      )
    )
  )
