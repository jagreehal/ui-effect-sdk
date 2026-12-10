// Adapted from shadcn-effect (MIT, Copyright (c) 2026 Shadcn Labs); see LICENSE-THIRD-PARTY.md.
import { CommandLine } from "#site/components/CommandLine"
import { CopyPromptButton } from "#site/components/CopyPrompt"
import { demos } from "#site/demos/registry"
import { buttonClass } from "#site/lib/button"
import { Icon } from "#site/lib/icon"
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  LayoutGridIcon
} from "#site/lib/icons"
import { cn } from "#site/lib/utils"
import { componentsHref, docHref } from "#site/routes"
import { Schema } from "effect"
import { Html } from "effect/ui/html"

/** A showcase demo, marked so main.ts defines its elements and ui-sdk's CSS styles it. */
const Live = <Msg>(h: Html.H<Msg>, name: string, className = "") => {
  const demo = demos.get(name)

  return h.div
    .key(name)
    .class(className)
    .attrs({ "data-demo": name, "data-example": `showcase/${name}` })
    .children(demo === undefined ? null : demo.Demo(h, {}))
}

// Read top to bottom, column by column: the grid is a masonry of CSS columns.
const showcase = [
  "showcase-settings",
  "showcase-team",
  "showcase-transfer",
  "showcase-verify",
  "showcase-schedule",
  "showcase-command",
  "showcase-usage",
  "showcase-payment",
  "showcase-feedback"
]

const card = "bg-card text-card-foreground rounded-xl border p-6 shadow-xs"

const External = <Msg>(h: Html.H<Msg>, href: string, label: string) =>
  h.a
    .class(
      "hover:text-foreground inline-flex items-center gap-1 font-medium underline underline-offset-4 [&_svg]:size-3.5"
    )
    .attrs({ href, target: "_blank", rel: "noreferrer" })
    .children(label, Icon(h, ArrowUpRightIcon))

const BuiltOn = <Msg>(h: Html.H<Msg>, options: {
  readonly name: string
  readonly links: ReadonlyArray<readonly [string, string]>
  readonly text: string
  readonly brings: ReadonlyArray<string>
}) =>
  h.div.key(options.name).class(cn(card, "flex flex-col gap-4")).children(
    h.div.class("flex items-baseline justify-between gap-4").children(
      h.h3.class("text-lg font-semibold tracking-tight").children(options.name),
      h.div.class("text-muted-foreground flex gap-3 text-sm").children(
        options.links.map(([href, label]) =>
          h.span.key(href).children(External(h, href, label))
        )
      )
    ),
    h.p.class("text-muted-foreground text-[0.95rem] leading-relaxed").children(
      options.text
    ),
    h.ul.class("flex flex-wrap gap-1.5").children(
      options.brings.map((item) =>
        h.li.key(item).class(
          "bg-secondary text-secondary-foreground rounded-md px-2 py-0.5 font-mono text-xs"
        ).children(item)
      )
    )
  )

const facts: ReadonlyArray<readonly [string, string]> = [
  [
    "update decides",
    "A Switch shows model.notify. Refuse the change in update and the Switch stays put."
  ],
  [
    "Agents go through update too",
    "ui-sdk's agent bridge fires the same change event a click fires, with source \"agent\"."
  ],
  [
    "Generated from ui-sdk's manifest",
    "pnpm generate reads custom-elements.json and writes all 56 entries. Rerun it for each ui-sdk release."
  ],
  [
    "Server rendering",
    "Render with HtmlServer, hydrate, then define the elements. This site works that way."
  ]
]

const sectionTitle =
  "text-2xl font-semibold tracking-tight text-balance sm:text-3xl"

export const HomePage = Html.component({
  name: "HomePage",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.main.class("flex flex-1 flex-col").children(
      h.section.class("relative mx-auto w-full max-w-screen-2xl px-6").children(
        h.div.class(
          "flex flex-col items-center gap-4 pt-12 pb-10 text-center md:pt-20 lg:pt-24"
        ).children(
          h.p.class(
            "text-muted-foreground rounded-full border px-3 py-1 font-mono text-xs"
          ).children("Effect UI × ui-sdk"),
          h.h1
            .class(
              "from-foreground via-foreground to-foreground/65 max-w-4xl bg-linear-to-b bg-clip-text text-4xl leading-tight font-semibold tracking-tight text-balance text-transparent lg:leading-[1.1] xl:text-6xl xl:tracking-tighter"
            )
            .children(
              "Build your own Effect UI components, with your coding agent"
            ),
          h.p.class(
            "text-foreground/80 max-w-2xl text-base text-balance sm:text-lg"
          ).children(
            "ui-effect-sdk is the glue between Effect UI and ui-sdk. Your agent gets typed bindings for ui-sdk's 56 entries, and recipes for styled components and new widgets. ui-sdk handles keyboard, focus and ARIA. Your update decides every change, whether a person or an agent asked."
          ),
          h.div.class("mt-4 w-full max-w-xl text-left").children(
            CommandLine(h, {
              props: {
                args:
                  "effect@^4.2.1 @ui-sdk/web@0.1.0-beta.24 @ui-sdk/core@0.1.0-beta.24 ui-effect-sdk",
                mode: "install"
              }
            })
          ),
          h.div.class("mt-4 flex flex-wrap items-center justify-center gap-3")
            .children(
              h.a
                .class(buttonClass({ size: "lg" }))
                .attr("href", docHref("getting-started"))
                .children("Get started", Icon(h, ArrowRightIcon)),
              h.a
                .class(buttonClass({ variant: "outline", size: "lg" }))
                .attr("href", componentsHref)
                .children(Icon(h, LayoutGridIcon), "Browse components"),
              CopyPromptButton(h, { props: { size: "lg" } })
            )
        )
      ),
      h.section.class("mx-auto w-full max-w-4xl px-6 pb-16").attr(
        "aria-labelledby",
        "guarantee"
      ).children(
        h.div.class(cn(card, "flex flex-col gap-6 p-6 sm:p-8")).children(
          h.div.class("flex flex-col gap-1.5").children(
            h.h2.class("text-lg font-semibold tracking-tight").attr(
              "id",
              "guarantee"
            ).children(
              "Your ",
              h.code.class("font-mono text-[0.95em]").children("update"),
              " caps this transfer at 5,000"
            ),
            h.p.class("text-muted-foreground text-sm").children(
              "Drag the slider or ask the agent. Both requests reach the same update, and the Slider shows what the Model holds."
            )
          ),
          Live(h, "showcase-guarantee")
        )
      ),
      h.section
        .class(
          "bg-muted/60 dark:bg-muted/20 relative w-full overflow-hidden border-y px-6 py-14"
        )
        .attr("aria-labelledby", "showcase")
        .children(
          h.div.class(
            "mx-auto mb-8 flex max-w-screen-xl flex-col gap-2 text-center"
          ).children(
            h.h2.class(sectionTitle).attr("id", "showcase").children(
              "Built with the bindings"
            ),
            h.p.class("text-muted-foreground mx-auto max-w-xl text-balance")
              .children(
                "Each card is an Effect UI Component with its own Model. Try them."
              )
          ),
          h.div
            .class(
              "mx-auto w-full max-w-screen-xl columns-1 gap-6 md:columns-2 xl:columns-3"
            )
            .children(
              showcase.flatMap((name) =>
                !demos.has(name) ?
                  [] :
                  Live(h, name, cn(card, "mb-6 min-w-0 break-inside-avoid"))
              )
            )
        ),
      h.section.class("mx-auto w-full max-w-screen-xl px-6 py-16").attr(
        "aria-labelledby",
        "built-on"
      ).children(
        h.div.class("mb-8 flex flex-col gap-2 text-center").children(
          h.h2.class(sectionTitle).attr("id", "built-on").children(
            "Built on two projects"
          ),
          h.p.class("text-muted-foreground mx-auto max-w-xl text-balance")
            .children(
              "ui-effect-sdk adds the glue between them and nothing else."
            )
        ),
        h.div.class("grid gap-6 md:grid-cols-2").children(
          BuiltOn(h, {
            name: "Effect UI",
            links: [["https://ui.effect.website", "ui.effect.website"]],
            text:
              "Effect UI follows the Elm Architecture. Your Component's Model holds the state, update decides each Message, and the view renders the result.",
            brings: [
              "Model",
              "update",
              "Schema",
              "server rendering",
              "DevTools"
            ]
          }),
          BuiltOn(h, {
            name: "ui-sdk",
            links: [
              ["https://ui-sdk.dev", "ui-sdk.dev"],
              ["https://github.com/vercel-labs/ui", "GitHub"]
            ],
            text:
              "ui-sdk ships accessible behaviors as custom elements, described in custom-elements.json. createAgent opens the agent bridge, so an agent can read the page and act on it.",
            brings: ["keyboard", "focus", "ARIA", "popups", "agent bridge"]
          })
        ),
        h.div.class("mt-12 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4")
          .children(
            facts.map(([title, text]) =>
              h.div.key(title).class("flex flex-col gap-1.5 border-t pt-4")
                .children(
                  h.h3.class("font-medium").children(title),
                  h.p.class("text-muted-foreground text-sm leading-relaxed")
                    .children(text)
                )
            )
          )
      )
    )
})
