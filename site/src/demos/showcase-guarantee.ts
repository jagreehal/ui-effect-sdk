import { buttonClass } from "#site/lib/button"
import { Effect, Option, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, FieldLabel } from "ui-effect-sdk/field"
import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  SliderValue
} from "ui-effect-sdk/slider"

export const entries = ["slider", "field"]

const LIMIT = 5000

const LABEL = "Transfer amount"

const Message = UiSchema.TaggedEnum({
  ChangedAmount: { amount: Schema.Number, source: Schema.String },
  ClickedAskAgent: {},
  ReadAgentSnapshot: { value: Schema.NullOr(Schema.Number) }
})

const nextFrame = () =>
  new Promise<void>((resolve) => {
    requestAnimationFrame(() => {
      resolve()
    })
  })

// Asks ui-sdk's agent bridge for 9000, as an assistant would, then reads the
// agent's next snapshot once the page has rendered the Model's answer.
const AskAgent = Command.make(
  "AskAgentFor9000",
  {},
  () =>
    Effect.promise(async () => {
      const { createAgent } = await import("@ui-sdk/web/agent")
      const agent = createAgent()

      await agent.act({
        steps: [{ ref: LABEL, action: "setValue", args: [9000] }]
      })
      await nextFrame()
      await nextFrame()

      const slider = agent.snapshot().find((c) => c.label === LABEL)

      const value = Schema.decodeUnknownOption(Schema.Number)(slider?.["value"])

      return Message.ReadAgentSnapshot({
        value: Option.getOrNull(value)
      })
    })
)

const Readout = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly label: string
    readonly value: number | null
    readonly empty: string
    readonly id: string
    readonly note: string
  }
) =>
  h.div.class("flex flex-col gap-0.5 rounded-lg border px-3 py-2.5").children(
    h.span.class("text-muted-foreground text-xs whitespace-nowrap").children(
      options.label
    ),
    h.span
      .class(
        options.value === null
          ? "text-muted-foreground py-1 text-sm"
          : "font-mono text-lg font-medium tabular-nums"
      )
      .attr("data-testid", options.id)
      .children(
        options.value === null
          ? options.empty
          : options.value.toLocaleString("en-US")
      ),
    h.span.class("text-muted-foreground truncate text-xs").children(
      options.note
    )
  )

/** The guarantee, live: update clamps the amount, whoever asked. */
export const Demo = Html.component({
  name: "GuaranteeDemo",
  model: Schema.Struct({
    amount: Schema.Number,
    requested: Schema.NullOr(Schema.Number),
    source: Schema.String,
    snapshot: Schema.NullOr(Schema.Number)
  }),
  message: Message
}).make({
  init: () => ({
    amount: 2500,
    requested: null,
    source: "no one yet",
    snapshot: null
  }),
  update: {
    // Clamped: the Slider shows the Model's value, not the requested one.
    ChangedAmount: ($, { amount, source }) =>
      $.evolve({
        amount: () => Math.min(amount, LIMIT),
        requested: () => amount,
        source: () => source
      }),
    ClickedAskAgent: ($) => $.run(AskAgent.make()),
    ReadAgentSnapshot: ($, { value }) => $.evolve({ snapshot: () => value })
  },
  view: (h, model) =>
    h.div.class("grid w-full gap-6 md:grid-cols-[1fr_auto] md:items-center")
      .children(
        h.div.class("flex flex-col gap-4").children(
          Field(h).children(
            Slider(h)
              .attr("aria-label", LABEL)
              .prop("min", 0)
              .prop("max", 10_000)
              .prop("step", 100)
              .pipe(
                Slider.value.as(
                  Schema.Number,
                  model.amount,
                  (amount, { source }) =>
                    Message.ChangedAmount({ amount, source })
                )
              )
              .children(
                h.div.attr("data-slot", "row").children(
                  FieldLabel(h).children(LABEL),
                  SliderValue(h)
                ),
                SliderControl(h).children(
                  SliderTrack(h).children(
                    SliderIndicator(h),
                    SliderThumb(h).attr("aria-label", LABEL)
                  )
                )
              )
          ),
          h.div.class("flex flex-wrap items-center gap-3").children(
            h.button
              .class(buttonClass())
              .attrs({ type: "button", "data-testid": "ask-agent" })
              .on("click", Message.ClickedAskAgent())
              .children("Ask the agent for 9,000"),
            h.span.class("text-muted-foreground text-sm").children(
              "or drag past 5,000"
            )
          )
        ),
        h.div.class("grid gap-2 sm:grid-cols-3 md:w-[22rem]").children(
          Readout(h, {
            label: "Asked for",
            value: model.requested,
            empty: "Not asked yet",
            id: "requested",
            note: model.requested === null
              ? "slider or agent"
              : `by ${model.source}`
          }),
          Readout(h, {
            label: "update kept",
            value: model.amount,
            empty: "",
            id: "accepted",
            note: "in the Model"
          }),
          Readout(h, {
            label: "Agent reads",
            value: model.snapshot,
            empty: "Not read yet",
            id: "snapshot",
            note: "next snapshot()"
          })
        )
      )
})
