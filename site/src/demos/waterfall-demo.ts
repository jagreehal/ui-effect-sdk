import { Icon } from "#site/lib/icon"
import { ChevronRightIcon } from "#site/lib/icons"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  Waterfall,
  WaterfallAxis,
  WaterfallBar,
  WaterfallColumnHeader,
  WaterfallHeaderRow,
  WaterfallIndicator,
  WaterfallRow,
  WaterfallRowHeader
} from "ui-effect-sdk/waterfall"

export const entries = ["waterfall"]

interface Span {
  readonly value: string
  readonly label: string
  readonly start: number
  readonly duration: number
  readonly children?: Array<Span>
}

const trace: Array<Span> = [
  {
    value: "checkout",
    label: "POST /checkout",
    start: 0,
    duration: 920,
    children: [
      { value: "auth", label: "auth.verify", start: 12, duration: 64 },
      {
        value: "cart",
        label: "cart.load",
        start: 80,
        duration: 310,
        children: [
          {
            value: "cart-db",
            label: "db.query carts",
            start: 96,
            duration: 140
          },
          { value: "prices", label: "pricing.quote", start: 240, duration: 136 }
        ]
      },
      {
        value: "payment",
        label: "payments.charge",
        start: 400,
        duration: 470,
        children: [
          { value: "fraud", label: "fraud.score", start: 410, duration: 120 },
          {
            value: "gateway",
            label: "gateway.capture",
            start: 540,
            duration: 310
          }
        ]
      },
      { value: "email", label: "email.enqueue", start: 880, duration: 30 }
    ]
  }
]

const flatten = (spans: ReadonlyArray<Span>): ReadonlyArray<Span> =>
  spans.flatMap((span) => [span, ...flatten(span.children ?? [])])

const Message = UiSchema.TaggedEnum({
  SelectedSpan: { span: Schema.NullOr(Schema.String), source: Schema.String },
  ExpandedSpans: {
    expanded: Schema.Array(Schema.String),
    source: Schema.String
  }
})

export const Demo = Html.component({
  name: "WaterfallDemo",
  model: Schema.Struct({
    span: Schema.NullOr(Schema.String),
    expanded: Schema.Array(Schema.String),
    source: Schema.String
  }),
  message: Message
}).make({
  init: () => ({ span: null, expanded: ["checkout"], source: "none yet" }),
  update: {
    SelectedSpan: ($, { span, source }) =>
      $.evolve({ span: () => span, source: () => source }),
    ExpandedSpans: ($, { expanded, source }) =>
      $.evolve({ expanded: () => expanded, source: () => source })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").class("w-full").children(
      Waterfall(h)
        .attr("aria-label", "Checkout trace")
        .prop("items", trace)
        .prop("format", {
          style: "unit",
          unit: "millisecond",
          unitDisplay: "narrow"
        })
        .pipe(
          Waterfall.value(
            model.span,
            (span, { source }) => Message.SelectedSpan({ span, source })
          ),
          Waterfall.expanded(
            model.expanded,
            (expanded, { source }) =>
              Message.ExpandedSpans({ expanded, source })
          )
        )
        .children(
          WaterfallHeaderRow(h)(
            WaterfallColumnHeader(h)("Span"),
            WaterfallColumnHeader(h).attr("aria-label", "Timeline").children(
              WaterfallAxis(h)
            )
          ),
          ...flatten(trace).map((span) =>
            WaterfallRow(h).key(span.value).attr("value", span.value).children(
              WaterfallRowHeader(h)(
                span.children
                  ? WaterfallIndicator(h)(Icon(h, ChevronRightIcon))
                  : null,
                span.label
              ),
              WaterfallBar(h)
            )
          )
        ),
      h.output.attr("data-slot", "output").children(
        `Model: selected ${model.span ?? "nothing"}, open [${
          model.expanded.join(", ")
        }], last change from ${model.source}`
      )
    )
})
