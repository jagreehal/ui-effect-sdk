import { JumpToHeading, SpyHeadings, Toc } from "@/registry/new-york/ui/toc"
import { Schema } from "effect"
import { Command, Mount, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const sections = [
  {
    name: "starter",
    text: "Wake the starter",
    depth: 1,
    body:
      "Take it out of the cold the night before. Feed it equal weights of flour and water, and leave the lid loose. By morning it should have doubled and smell of yoghurt."
  },
  {
    name: "dough",
    text: "Mix the dough",
    depth: 1,
    body:
      "Stir the starter into the water first, then add the flour. Wait half an hour before the salt, so the flour can drink."
  },
  {
    name: "fold",
    text: "Fold, don't knead",
    depth: 2,
    body:
      "Wet a hand, lift one side and lay it over the middle. Turn the bowl and do it again, four times round. Come back every half hour for two hours."
  },
  {
    name: "rest",
    text: "Let it rest",
    depth: 2,
    body:
      "It is ready when it wobbles and has a few bubbles on top. A warm kitchen takes four hours, a cool one takes seven."
  },
  {
    name: "bake",
    text: "Bake it",
    depth: 1,
    body:
      "Heat the pot in the oven until it is as hot as it gets. Bake for 25 minutes with the lid on, then 20 without, until the crust is the brown of a chestnut."
  },
  {
    name: "keep",
    text: "Keep it",
    depth: 1,
    body:
      "Leave it alone for an hour. Then store it cut side down on the board, and toast it from the third day."
  }
] as const

const TocDemoMessage = UiSchema.TaggedEnum({
  ScrolledTo: { active: Schema.Array(Schema.String) },
  ChoseHeading: { id: Schema.String }
})

export const TocDemo = Html.component({
  name: "TocDemo",
  model: Schema.Struct({ active: Schema.Array(Schema.String) }),
  message: TocDemoMessage
}).make({
  init: () => ({ active: [] }),
  update: {
    ScrolledTo: ($, { active }) => $.evolve({ active: () => active }),
    ChoseHeading: ($, { id }) =>
      $.run(JumpToHeading.make({ id }).pipe(Command.asNoop))
  },
  view: (h, model) => {
    const headings = sections.map(({ depth, name, text }) => ({
      id: h.id(name),
      depth,
      text
    }))

    return h.div
      .class("flex w-full max-w-2xl flex-col-reverse gap-6 sm:flex-row")
      .children(
        h.div
          .class(
            "focus-visible:ring-ring/50 relative h-80 min-w-0 shrink-0 overflow-y-auto overscroll-contain rounded-xl border p-5 outline-none focus-visible:ring-3 sm:flex-1"
          )
          .attrs({ role: "region", "aria-label": "Recipe", tabindex: "0" })
          .onMount(
            SpyHeadings({ ids: headings.map(({ id }) => id) }).pipe(
              Mount.map((active) => TocDemoMessage.ScrolledTo({ active }))
            )
          )
          .children(
            sections.map(({ body, depth, name, text }) =>
              h.section.key(name).class("mb-10 last:mb-0").children(
                (depth === 1 ? h.h2 : h.h3)
                  .class(
                    depth === 1
                      ? "scroll-mt-5 text-lg font-semibold outline-none"
                      : "scroll-mt-5 text-base font-medium outline-none"
                  )
                  .attrs({ id: h.id(name), tabindex: "-1" })
                  .children(text),
                h.p.class("text-muted-foreground mt-2 text-sm/relaxed")
                  .children(body)
              )
            )
          ),
        Toc(h, {
          class: "shrink-0 sm:w-44",
          title: "On this page",
          headings,
          active: model.active,
          onChoose: (id) => TocDemoMessage.ChoseHeading({ id })
        })
      )
  }
})
