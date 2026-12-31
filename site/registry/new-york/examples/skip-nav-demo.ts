import { Button } from "@/registry/new-york/ui/button"
import { Kbd } from "@/registry/new-york/ui/kbd"
import { SkipNavContent, SkipNavLink } from "@/registry/new-york/ui/skip-nav"
import { Schema } from "effect"
import { Component, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"

const Link = Html.ref("SkipNavDemo.link", "a")

const SkipNavDemoMessage = UiSchema.TaggedEnum({
  ClickedStart: {},
  FocusedLink: {},
  FocusedMenu: { page: Schema.String },
  FocusedContent: {},
  LeftDemo: {}
})

export const SkipNavDemo = Html.component({
  name: "SkipNavDemo",
  model: Schema.Struct({ focus: Schema.String }),
  message: SkipNavDemoMessage
}).make({
  init: () => ({ focus: "outside this page" }),
  update: {
    ClickedStart: ($) => $.run(HtmlCommand.focus(Link, () => Component.noop)),
    FocusedLink: ($) => $.evolve({ focus: () => "on the skip link" }),
    FocusedMenu: ($, { page }) =>
      $.evolve({ focus: () => `on ${page}, in the menu` }),
    FocusedContent: ($) =>
      $.evolve({ focus: () => "on the content, past the menu" }),
    LeftDemo: ($) => $.evolve({ focus: () => "outside this page" })
  },
  view: (h, model) => {
    const id = h.id("content")

    return h.div.class("flex w-full max-w-md flex-col gap-4").children(
      h.div.class("flex flex-wrap items-center justify-between gap-2").children(
        Button(h, { variant: "outline", size: "sm" })
          .on("click", SkipNavDemoMessage.ClickedStart())
          .children("Arrive by keyboard"),
        h.output.class("text-muted-foreground text-sm").children(
          `Focus is ${model.focus}.`
        )
      ),
      h.div.class("relative overflow-hidden rounded-xl border text-sm")
        .children(
          SkipNavLink(h, {
            id,
            class: "focus:absolute focus:start-2 focus:top-2"
          })
            .ref(Link)
            .on("focus", SkipNavDemoMessage.FocusedLink())
            .on("blur", SkipNavDemoMessage.LeftDemo())
            .children("Skip to content"),
          h.nav
            .class("bg-muted/50 flex justify-end gap-1 border-b p-2")
            .attr("aria-label", "Example site")
            .children(
              ["News", "Recipes", "Shop"].map((page) =>
                Button(h, { variant: "ghost", size: "sm" })
                  .key(page)
                  .on("focus", SkipNavDemoMessage.FocusedMenu({ page }))
                  .on("blur", SkipNavDemoMessage.LeftDemo())
                  .children(page)
              )
            ),
          SkipNavContent(h, {
            id,
            class:
              "focus:ring-ring/50 rounded-b-xl p-4 focus:ring-3 focus:ring-inset"
          })
            .on("focus", SkipNavDemoMessage.FocusedContent())
            .on("blur", SkipNavDemoMessage.LeftDemo())
            .children(
              h.p.class("font-medium").children("Plum cake for a crowd"),
              h.p.class("text-muted-foreground mt-1").children(
                "Press ",
                Kbd(h).children("Enter"),
                " on the link and focus lands here, past the three buttons above."
              )
            )
        )
    )
  }
})
