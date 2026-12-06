// Adapted from shadcn-effect (MIT, Copyright (c) 2026 Shadcn Labs); see LICENSE-THIRD-PARTY.md.
import { CodeBlock } from "#site/components/Code"
import { demos, styledDemos } from "#site/demos/registry"
import { cn } from "#site/lib/utils"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const ComponentPreviewMessage = UiSchema.TaggedEnum({
  ClickedPreviewTab: {},
  ClickedCodeTab: {}
})

const tab = (selected: boolean) =>
  cn(
    "relative h-9 px-1 text-sm font-medium transition-colors",
    selected
      ? "text-foreground after:bg-foreground after:absolute after:inset-x-0 after:-bottom-px after:h-0.5"
      : "text-muted-foreground hover:text-foreground"
  )

/** The demo and its source file: the site's own, or the registry's styled example. */
const pick = (name: string, styled: boolean) =>
  styled
    ? { demo: styledDemos.get(name), file: `registry/${name}-demo.ts` }
    : { demo: demos.get(name)?.Demo, file: `${name}-demo.ts` }

/**
 * A demo from `src/demos/<name>-demo.ts`, live, with a tab for its code.
 * The frame is marked `data-demo`, so `main.ts` registers its elements
 * once hydration has started, and `data-example`, so ui-sdk's example CSS
 * styles it. With `styled`, it shows the registry's example instead, which
 * styles itself with Tailwind, so the frame leaves `data-example` off.
 */
export const ComponentPreview = Html.component({
  name: "ComponentPreview",
  props: Schema.Struct({
    name: Schema.String,
    styled: Schema.optionalKey(Schema.Boolean),
    class: Schema.optionalKey(Schema.String)
  }),
  model: Schema.Struct({ tab: Schema.Literals(["preview", "code"]) }),
  message: ComponentPreviewMessage
}).make({
  init: () => ({ tab: "preview" as const }),
  update: {
    ClickedPreviewTab: ($) => $.evolve({ tab: "preview" }),
    ClickedCodeTab: ($) => $.evolve({ tab: "code" })
  },
  view: (h, model) => {
    const styled = h.props.styled === true

    const { demo, file } = pick(h.props.name, styled)

    return h.div.class("group relative my-4 flex flex-col gap-2").attrs({
      "data-demo": h.props.name,
      "data-slot": "component-preview"
    }).children(
      h.div.class("flex items-center gap-4 border-b").attr("role", "tablist")
        .children(
          h.button
            .class(tab(model.tab === "preview"))
            .attrs({
              type: "button",
              role: "tab",
              "aria-selected": model.tab === "preview" ? "true" : "false"
            })
            .on("click", ComponentPreviewMessage.ClickedPreviewTab())
            .children("Preview"),
          h.button
            .class(tab(model.tab === "code"))
            .attrs({
              type: "button",
              role: "tab",
              "aria-selected": model.tab === "code" ? "true" : "false"
            })
            .on("click", ComponentPreviewMessage.ClickedCodeTab())
            .children("Code")
        ),
      // Both panels render, so the code is highlighted on the server and the
      // example keeps its state while the code shows.
      h.div
        .class(
          cn(
            "bg-background relative flex min-h-[350px] w-full items-center justify-center overflow-x-auto rounded-xl border p-6 sm:p-10",
            model.tab !== "preview" && "hidden",
            h.props.class
          )
        )
        .attrs({
          role: "tabpanel",
          "aria-label": styled ? "Styled preview" : "Preview"
        })
        .children(
          h.div
            .class("flex w-full flex-col items-center justify-center")
            .attrs(styled ? {} : { "data-example": `${h.props.name}/demo` })
            .children(
              demo === undefined
                ? h.p.class("text-muted-foreground text-sm").children(
                  `No demo named ${h.props.name}.`
                )
                : demo(h, {})
            )
        ),
      h.div.class(cn(model.tab !== "code" && "hidden")).attr("role", "tabpanel")
        .children(
          CodeBlock(h, {
            props: {
              file,
              title: `${h.props.name}-demo.ts`,
              class: "max-h-[450px]"
            }
          })
        )
    )
  }
})
