import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * A payment card that turns over when pressed. Your Model says which side
 * shows. It only draws the text you give it:
 *
 * `CreditCard(h, { side: model.side }).on("click", Message.TurnedCard()).children(CreditCardFront(h, { side: model.side }).children(...), CreditCardBack(h, { side: model.side }).children(...))`
 */
export const CreditCard = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly side: "front" | "back" }
) =>
  h.button
    .attrs({
      type: "button",
      // Cards read left to right in every country.
      dir: "ltr",
      "aria-pressed": options.side === "back" ? "true" : "false"
    })
    .class(
      cn(
        "group/credit-card focus-visible:ring-ring/50 @container relative block aspect-[1.586] w-full max-w-96 cursor-pointer rounded-xl text-start outline-none perspective-distant focus-visible:ring-3",
        options.class
      )
    )

const face =
  "bg-foreground text-background absolute inset-0 overflow-hidden rounded-xl shadow-md transition-transform duration-700 backface-hidden motion-reduce:transition-none"

/** The side with the number. The hidden side is kept from screen readers. */
export const CreditCardFront = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly side: "front" | "back" }
) =>
  h.span
    .attr("aria-hidden", options.side === "front" ? undefined : "true")
    .class(
      cn(face, options.side === "back" && "rotate-y-180", options.class)
    )

/** The side with the stripe, drawn here, and the security code. */
export const CreditCardBack = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly side: "front" | "back" }
) =>
  h.span
    .attr("aria-hidden", options.side === "back" ? undefined : "true")
    .class(
      cn(
        face,
        "before:absolute before:inset-x-0 before:top-[12%] before:h-[20%] before:bg-current before:opacity-30",
        options.side === "front" && "-rotate-y-180",
        options.class
      )
    )

/** The contact chip, at the start edge. */
export const CreditCardChip = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.svg.attrs({ viewBox: "0 0 52 40", "aria-hidden": "true" }).class(
    cn("absolute start-[6%] top-[40%] w-[12%]", options.class)
  ).children(
    h.rect.attrs({
      x: "1",
      y: "1",
      width: "50",
      height: "38",
      rx: "6",
      fill: "#d4b26a",
      stroke: "#7a5f24"
    }),
    h.path.attrs({
      d: "M1 14h17M1 26h17M34 14h17M34 26h17M18 1v38M34 1v38M18 14h16M18 26h16",
      stroke: "#7a5f24",
      fill: "none"
    })
  )

/** The number, spaced as it should read. */
export const CreditCardNumber = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.span.class(
    cn(
      "absolute start-[6%] bottom-[20%] font-mono text-[6cqw] leading-none tabular-nums",
      options.class
    )
  )

/** The name and expiry, in a row along the bottom. */
export const CreditCardDetails = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.span.class(
    cn(
      "absolute start-[6%] end-[26%] bottom-[8%] flex gap-[6%] text-[3.6cqw] leading-none font-medium [&>:first-child]:truncate",
      options.class
    )
  )

/** The security code, in the strip on the back. */
export const CreditCardCode = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.span.class(
    cn(
      "bg-background text-foreground absolute inset-x-[6%] top-[42%] flex h-[16%] items-center justify-end rounded-sm px-[4%] font-mono text-[4.5cqw]",
      options.class
    )
  )

/** A made-up network's mark. Put your network's own artwork here. */
export const CreditCardNetwork = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.svg.attrs({
    viewBox: "0 0 48 32",
    role: "img",
    "aria-label": "Card network"
  }).class(cn("absolute end-[6%] bottom-[8%] w-[14%]", options.class))
    .children(
      h.path.attrs({ d: "M2 30 16 2h10L12 30z", fill: "currentColor" }),
      h.path.attrs({
        d: "M22 30 36 2h10L32 30z",
        fill: "currentColor",
        opacity: "0.55"
      })
    )
