// Register the elements once, at your app's entry point: import "@ui-sdk/web/input"
import { Button } from "@/registry/new-york/ui/button"
import type { GeneratedImageState } from "@/registry/new-york/ui/generated-image"
import { GeneratedImage } from "@/registry/new-york/ui/generated-image"
import { Input, InputControl } from "@/registry/new-york/ui/input"
import { Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

// Stands in for a model: the same dunes, colored from the prompt's letters.
const draw = (prompt: string) => {
  const hue = prompt.split("").reduce(
    (sum, letter) => sum + (letter.codePointAt(0) ?? 0),
    100
  ) % 360

  const color = (turn: number, light: number) =>
    `hsl(${(hue + turn) % 360} 75% ${light}%)`

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320"><defs><linearGradient id="a" x2="0" y2="1"><stop stop-color="${
      color(0, 30)
    }"/><stop offset="1" stop-color="${
      color(40, 72)
    }"/></linearGradient></defs><path fill="url(#a)" d="M0 0h320v320H0z"/><circle cx="224" cy="104" r="38" fill="${
      color(60, 85)
    }"/><path fill="${
      color(320, 48)
    }" d="M0 206c70-52 128-22 190 6s92 10 130-18v126H0z"/><path fill="${
      color(290, 30)
    }" d="M0 254c62-30 118-8 176 12s104 6 144-20v74H0z"/></svg>`

  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

const Picture = UiSchema.TaggedEnum({
  Generating: {},
  Done: { prompt: Schema.String },
  Stopped: {}
})

const GeneratedImageDemoMessage = UiSchema.TaggedEnum({
  TypedPrompt: { prompt: Schema.String },
  SubmittedPrompt: {},
  ClickedStop: {},
  GeneratedImage: { prompt: Schema.String }
})

const Generate = Command.make(
  "GeneratedImageDemo.Generate",
  { args: { prompt: Schema.String }, mode: "switch" },
  ({ prompt }) =>
    Effect.sleep("2 seconds").pipe(
      Effect.as(GeneratedImageDemoMessage.GeneratedImage({ prompt }))
    )
)

const toImage: (picture: typeof Picture.Type) => GeneratedImageState = Picture
  .match({
    Generating: () => ({ state: "generating" as const }),
    Done: ({ prompt }) => ({
      state: "done" as const,
      src: draw(prompt),
      alt: prompt
    }),
    Stopped: () => ({
      state: "error" as const,
      message: "Stopped before it finished"
    })
  })

export const GeneratedImageDemo = Html.component({
  name: "GeneratedImageDemo",
  model: Schema.Struct({
    prompt: Schema.String,
    picture: Picture,
    note: Schema.String
  }),
  message: GeneratedImageDemoMessage
}).make({
  init: () => ({
    prompt: "Dunes under a low sun",
    picture: Picture.Done({ prompt: "Dunes under a low sun" }),
    note: "Change the prompt and generate again."
  }),
  update: {
    TypedPrompt: ($, { prompt }) => $.evolve({ prompt: () => prompt }),
    SubmittedPrompt: ($) => {
      const prompt = $.model.prompt.trim()

      // Refused: nothing to draw.
      return prompt === ""
        ? $.evolve({ note: () => "Write a prompt first." })
        : $.evolve({
          picture: () => Picture.Generating(),
          note: () => `Drawing "${prompt}".`
        }).run(Generate.make({ prompt }))
    },
    ClickedStop: ($) =>
      $.evolve({
        picture: () => Picture.Stopped(),
        note: () => "Stopped."
      }).run(Command.interrupt(Generate)),
    GeneratedImage: ($, { prompt }) =>
      $.evolve({
        picture: () => Picture.Done({ prompt }),
        note: () => `Drew "${prompt}".`
      })
  },
  view: (h, model) => {
    const generating = model.picture._tag === "Generating"

    return h.div.class("flex w-full max-w-72 flex-col gap-3").children(
      GeneratedImage(h, { image: toImage(model.picture) }),
      h.form
        .class(
          "flex items-center gap-2 *:[ui-input]:min-w-0 *:[ui-input]:flex-1"
        )
        .on(
          "submit",
          generating
            ? GeneratedImageDemoMessage.ClickedStop()
            : GeneratedImageDemoMessage.SubmittedPrompt()
        )
        .children(
          Input.text(h, {
            input: InputControl(h).attr("aria-label", "Prompt"),
            value: model.prompt,
            onChange: (prompt) =>
              GeneratedImageDemoMessage.TypedPrompt({ prompt })
          }),
          Button(h, {
            variant: generating ? "outline" : "default",
            class: "min-w-21"
          })
            .attr("type", "submit")
            .children(generating ? "Stop" : "Generate")
        ),
      h.output.class("text-muted-foreground text-sm").children(model.note)
    )
  }
})
