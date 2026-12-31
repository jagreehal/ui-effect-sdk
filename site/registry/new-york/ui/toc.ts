import { cn } from "@/registry/new-york/lib/utils"
import { Effect, Queue, Schema, Stream } from "effect"
import { Command, Mount } from "effect/ui"
import type { Html } from "effect/ui/html"
import { NavigationLinks } from "effect/ui/kit"

/** One line of the outline. `depth` 1 is a section, 2 a part of one. */
export interface TocHeading {
  readonly id: string
  readonly text: string
  readonly depth?: 1 | 2 | 3 | undefined
}

/**
 * Reports the headings on screen, by id, as the element it is on scrolls.
 * While none is, it reports the last one above:
 * `h.article.onMount(SpyHeadings({ ids }).pipe(Mount.map((active) => Message.ScrolledTo({ active }))))`.
 */
export const SpyHeadings = Mount.makeStream(
  "SpyHeadings",
  { args: { ids: Schema.Array(Schema.String) } },
  (box: HTMLElement, { ids }) =>
    Stream.callback<ReadonlyArray<string>>((queue) =>
      Effect.acquireRelease(
        Effect.sync(() => {
          const headings = ids.flatMap((id) =>
            box.ownerDocument.getElementById(id) ?? []
          )

          const visible = new Set<Element>()

          const scrolls = box.scrollHeight > box.clientHeight &&
            getComputedStyle(box).overflowY !== "visible"

          let reported: string | undefined

          const report = () => {
            const top = scrolls ? box.getBoundingClientRect().top : 0

            const shown = headings.filter((heading) => visible.has(heading))

            const above = headings.filter((heading) =>
              heading.getBoundingClientRect().top <= top
            )

            const active = (shown.length > 0 ? shown : above.slice(-1)).map((
              { id }
            ) => id)

            // A scroll reports often, the list rarely changes.
            if (reported !== active.join()) {
              reported = active.join()
              Queue.offerUnsafe(queue, active)
            }
          }

          const observer = new IntersectionObserver((entries) => {
            for (const entry of entries) {
              if (entry.isIntersecting) {
                visible.add(entry.target)
              } else {
                visible.delete(entry.target)
              }
            }

            report()
          }, { root: scrolls ? box : null, threshold: 1 })

          for (const heading of headings) {
            observer.observe(heading)
          }

          // A jump between two spots with no heading in view changes no intersection.
          const listening = new AbortController()

          box.ownerDocument.addEventListener("scroll", report, {
            capture: true,
            passive: true,
            signal: listening.signal
          })

          return { listening, observer }
        }),
        ({ listening, observer }) =>
          Effect.sync(() => {
            listening.abort()
            observer.disconnect()
          })
      )
    )
)

// The window takes the body's overflow, unless the page has its own.
const isPageBody = (box: Element) =>
  box === box.ownerDocument.body &&
  getComputedStyle(box.ownerDocument.documentElement).overflowY === "visible"

/** Whether `box` scrolls by itself. The page and its body are the window's job. */
const scrollsY = (box: Element) =>
  box !== box.ownerDocument.scrollingElement && !isPageBody(box)
  && box.scrollHeight > box.clientHeight
  && /auto|scroll/.test(getComputedStyle(box).overflowY)

/**
 * Scrolls to a heading and moves focus to it. It scrolls only the nearest
 * scrolling box, so a page around the box stays put. Give the heading
 * `tabindex="-1"`.
 */
export const JumpToHeading = Command.make(
  "JumpToHeading",
  { args: { id: Schema.String } },
  ({ id }) =>
    Effect.sync(() => {
      const heading = document.getElementById(id)

      if (heading === null) {
        return
      }

      let box = heading.parentElement

      while (box !== null && !scrollsY(box)) {
        box = box.parentElement
      }

      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches

      const margin = Number.parseFloat(
        getComputedStyle(heading).scrollMarginTop
      )

      const from = box === null ? 0 : box.getBoundingClientRect().top

      ;(box ?? window).scrollBy({
        top: heading.getBoundingClientRect().top - from - margin,
        behavior: calm ? "instant" : "smooth"
      })
      heading.focus({ preventScroll: true })
    })
)

const indents = { 1: "ps-3", 2: "ps-6", 3: "ps-9" } as const

/**
 * The outline. `active` marks the links from `SpyHeadings`, and `onChoose`
 * makes the Message that runs `JumpToHeading`:
 * `Toc(h, { title: "On this page", headings, active: model.active, onChoose: (id) => Message.ChoseHeading({ id }) })`.
 * The up and down arrows move between its links.
 */
export const Toc = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly class?: string | undefined
    readonly title: string
    readonly headings: ReadonlyArray<TocHeading>
    readonly active: ReadonlyArray<string>
    readonly onChoose: (id: string) => Msg
  }
) =>
  NavigationLinks(h, {
    props: { orientation: "vertical" },
    view: (navigationLinks) =>
      navigationLinks.root(
        h.nav.class(cn("min-w-0 text-sm", options.class)).attr(
          "aria-label",
          options.title
        )
      ).children(
        h.p.class("text-muted-foreground mb-2 text-xs font-medium").children(
          options.title
        ),
        navigationLinks.list(h.ul.class("flex flex-col")).children(
          options.headings.map(({ depth, id, text }) =>
            navigationLinks.item(h.li.key(id)).children(
              navigationLinks.link({
                element: h.a
                  .class(
                    cn(
                      "text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 data-active:border-foreground data-active:text-foreground block rounded-e-sm border-s-2 py-1 leading-snug transition-colors outline-none focus-visible:ring-3 motion-reduce:transition-none",
                      indents[depth ?? 1]
                    )
                  )
                  .attr("href", `#${id}`)
                  // With a modifier the click is the browser's, for a new tab.
                  .on(
                    "click",
                    ({ alt, ctrl, meta, shift }) =>
                      alt || ctrl || meta || shift
                        ? undefined
                        : options.onChoose(id),
                    { preventDefault: true }
                  ),
                active: options.active.includes(id)
              })
                // Several headings can be on screen, but the reader is in one.
                .attr(
                  "aria-current",
                  options.active[0] === id ? "location" : undefined
                )
                .children(text)
            )
          )
        )
      )
  })
