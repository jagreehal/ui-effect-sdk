import { Button } from "@/registry/new-york/ui/button"
import { Skeleton } from "@/registry/new-york/ui/skeleton"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const SkeletonDemoMessage = UiSchema.TaggedEnum({ ToggledLoading: {} })

export const SkeletonDemo = Html.component({
  name: "SkeletonDemo",
  model: Schema.Struct({ article: Schema.Literals(["loading", "ready"]) }),
  message: SkeletonDemoMessage
}).make({
  init: () => ({ article: "loading" as const }),
  update: {
    ToggledLoading: ($) =>
      $.evolve({
        article: (article) => (article === "loading" ? "ready" : "loading")
      })
  },
  view: (h, model) => {
    const loading = model.article === "loading"

    return h.div.class("flex w-full max-w-sm flex-col gap-6").children(
      h.div
        .class("flex flex-col gap-4")
        .attr("aria-busy", loading ? "true" : "false")
        .children(
          loading
            ? Skeleton(h, { class: "h-32 w-full rounded-xl" }).key("shape")
            : h.div.key("picture").class(
              "h-32 w-full rounded-xl bg-linear-to-br from-sky-300 via-teal-500 to-emerald-800"
            ),
          h.div.class("flex items-center gap-3").children(
            loading
              ? Skeleton(h, { class: "size-10 shrink-0 rounded-full" }).key(
                "shape"
              )
              : h.span.key("initials").class(
                "bg-primary text-primary-foreground grid size-10 shrink-0 place-items-center rounded-full text-sm"
              ).attr("aria-hidden", "true").children("IO"),
            h.div.class("flex h-10 flex-1 flex-col justify-center gap-2")
              .children(
                loading
                  ? [
                    Skeleton(h, { class: "h-3.5 w-3/4" }).key("line-1"),
                    Skeleton(h, { class: "h-3.5 w-1/2" }).key("line-2")
                  ]
                  : h.div.key("text").class("text-sm").children(
                    h.p.class("font-medium").children("A week by the fjord"),
                    h.p.class("text-muted-foreground").children(
                      "Ines Okafor, 6 minutes"
                    )
                  )
              )
          )
        ),
      Button(h, {
        variant: "outline",
        size: "sm",
        class: "min-w-27 self-center"
      })
        .on("click", SkeletonDemoMessage.ToggledLoading())
        .children(loading ? "Finish loading" : "Load again")
    )
  }
})
