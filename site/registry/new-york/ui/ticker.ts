import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"

const format = (
  locale: string,
  value: number,
  options: Intl.NumberFormatOptions
) => new Intl.NumberFormat(locale, options).format(value)

/**
 * A symbol, its price and its change in percent, on one line that never
 * breaks, so it can sit in a sentence. Give the price a new value and it
 * slides in:
 *
 * `Ticker(h, { symbol: "KELP", price: 42.5, change: -1.2, currency: "EUR", locale: "de-DE" })`
 *
 * `accent` is the logo's background, any CSS one, and `locale` is fixed so
 * the server and the browser write the same text.
 */
export const Ticker = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly symbol: string
    readonly price: number
    /** In percent: 2.3 is +2.30%. */
    readonly change: number
    readonly currency?: string | undefined
    readonly locale?: string | undefined
    readonly accent?: string | undefined
    readonly class?: string | undefined
  }
) => {
  const {
    accent,
    change,
    currency = "USD",
    locale = "en-US",
    price,
    symbol
  } = options

  const shown = format(locale, price, {
    style: "currency",
    currency,
    // Above 1 the currency's own count stands: none for JPY, three for KWD.
    ...(price < 1 && { maximumFractionDigits: 4 })
  })

  return h.span
    .class(
      cn(
        "inline-flex items-center gap-2 text-sm whitespace-nowrap",
        options.class
      )
    )
    .children(
      accent === undefined
        ? null
        : h.span
          .class(
            "grid size-6 shrink-0 place-items-center rounded-full text-[0.65rem] font-semibold text-white"
          )
          .style({ background: accent })
          .attr("aria-hidden", "true")
          .children(symbol.slice(0, 1)),
      h.span.class("font-medium").children(symbol),
      h.span
        .key(shown)
        .class(
          "text-muted-foreground ms-auto inline-block animate-[ticker-in_200ms_ease-out] tabular-nums motion-reduce:animate-none"
        )
        .children(shown),
      h.span
        .class(
          cn(
            "inline-flex items-center gap-1 tabular-nums",
            change > 0 && "text-emerald-700 dark:text-emerald-400",
            change < 0 && "text-red-700 dark:text-red-400",
            change === 0 && "text-muted-foreground"
          )
        )
        .children(
          change === 0 ? null : h.svg
            .class(cn("size-2 fill-current", change < 0 && "rotate-180"))
            .attrs({ viewBox: "0 0 10 10", "aria-hidden": "true" })
            .children(h.path.attr("d", "M5 1 9.5 9h-9z")),
          format(locale, change / 100, {
            style: "percent",
            minimumFractionDigits: 2,
            signDisplay: "exceptZero"
          })
        )
    )
}
