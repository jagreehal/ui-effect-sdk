import { cn } from "@/registry/new-york/lib/utils"
import { Clock, Schema, Stream } from "effect"
import { Subscription, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const RelativeTimeMessage = UiSchema.TaggedEnum({
  Ticked: { now: Schema.Number }
})

// ICU versions differ in which space they put before AM, and the server and
// the browser have to write the same text.
const format = (
  locale: string,
  time: number,
  options: Intl.DateTimeFormatOptions
) =>
  new Intl.DateTimeFormat(locale, options).format(time).replaceAll(/\s/g, " ")

/**
 * The time in several zones, ticking together. The clock starts once the page
 * is live. With `value`, a moment in ms, it stands still on that one:
 *
 * `RelativeTime(h, { props: { zones: [{ code: "TYO", city: "Tokyo", zone: "Asia/Tokyo" }] } })`
 */
export const RelativeTime = Html.component({
  name: "RelativeTime",
  props: Schema.Struct({
    zones: Schema.Array(Schema.Struct({
      code: Schema.String,
      /** Read out in place of the code. */
      city: Schema.String,
      /** An IANA name, such as `Europe/Paris`. */
      zone: Schema.String
    })),
    value: Schema.optionalKey(Schema.Number),
    /** `en-US` by default. */
    locale: Schema.optionalKey(Schema.String),
    hourCycle: Schema.optionalKey(Schema.Literals(["h12", "h23"])),
    class: Schema.optionalKey(Schema.String)
  }),
  model: Schema.Struct({ now: Schema.NullOr(Schema.Number) }),
  message: RelativeTimeMessage
}).make({
  init: () => ({ now: null }),
  update: { Ticked: ($, { now }) => $.evolve({ now: () => now }) },
  subscriptions: ({ props }) => [
    props.value === undefined &&
    Subscription.make(
      "clock",
      // Four reads a second, so no second is skipped or shown late.
      Stream.tick("250 millis").pipe(
        Stream.mapEffect(() => Clock.currentTimeMillis),
        Stream.map((now) => Math.floor(now / 1000) * 1000),
        Stream.changes,
        Stream.map((now) => RelativeTimeMessage.Ticked({ now }))
      )
    )
  ],
  view: (h, model) => {
    const { hourCycle = "h12", locale = "en-US", value, zones } = h.props

    const time = value ?? model.now

    return h.ul.class(cn("flex w-full flex-col gap-2 text-sm", h.props.class))
      .children(
        zones.map(({ city, code, zone }) =>
          h.li.key(zone).class("flex items-center gap-2").children(
            h.abbr
              .class(
                "bg-muted text-muted-foreground w-11 shrink-0 rounded-md px-1.5 py-0.5 text-center font-mono text-xs no-underline"
              )
              .attrs({ title: city, "aria-label": city })
              .children(code),
            time === null
              ? h.span.key("waiting").class(
                "text-muted-foreground ms-auto font-mono"
              ).children("--:--:--")
              : h.time
                .key("time")
                .class("flex min-w-0 flex-1 items-center justify-between gap-2")
                .attr("datetime", new Date(time).toISOString())
                .children(
                  h.span.class("text-muted-foreground truncate").children(
                    format(locale, time, {
                      timeZone: zone,
                      weekday: "short",
                      month: "short",
                      day: "numeric"
                    })
                  ),
                  " ",
                  h.span.class("font-mono tabular-nums").children(
                    format(locale, time, {
                      timeZone: zone,
                      hourCycle,
                      hour: "2-digit",
                      minute: "2-digit",
                      second: value === undefined ? "2-digit" : undefined
                    })
                  )
                )
          )
        )
      )
  }
})
