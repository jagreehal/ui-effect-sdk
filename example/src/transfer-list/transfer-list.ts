import type { ChangeDetails, DragPreview } from "@ui-sdk/core"
import {
  bindDrag,
  bindDragPreview,
  createChange,
  createFocusRecovery,
  createRovingFocus,
  createSelection,
  createTypeahead,
  definePrimitive,
  dragThreshold,
  elements,
  isTypeaheadKey,
  labelOf
} from "@ui-sdk/core"

export type Side = "available" | "assigned"

// "move-press" and "move-key" aren't in the shared vocabulary.
export type TransferListReason =
  | "move-press"
  | "move-key"
  | "drag"
  | "imperative"

export interface TransferListOptions {
  value?: ReadonlyArray<string>
  defaultValue?: ReadonlyArray<string>
  onValueChange?: (
    value: ReadonlyArray<string>,
    details: ChangeDetails<TransferListReason>
  ) => void
}

interface Drag {
  readonly to: Side
  readonly keys: ReadonlyArray<string>
  readonly over: boolean
}

interface State {
  value: ReadonlyArray<string>
  availableSelected: Array<string>
  assignedSelected: Array<string>
  availableFocused: string | null
  assignedFocused: string | null
  drag: Drag | null
}

/** The option an event landed on. */
interface Target {
  readonly key: string
  readonly el: HTMLElement
}

interface OptionProps {
  value: string
  label?: string
}

type Why = { reason: TransferListReason; event?: Event | undefined }

type SelectionReason = "item-press" | "list-navigation"

const other = (side: Side): Side =>
  side === "available" ? "assigned" : "available"

const selectedKey = (side: Side) => `${side}Selected` as const

const focusedKey = (side: Side) => `${side}Focused` as const

const optionSlot = (side: Side) => `${side}-option` as const

const inside = (el: HTMLElement | null | undefined, x: number, y: number) => {
  const box = el?.getBoundingClientRect()

  return box !== undefined &&
    x >= box.left && x <= box.right && y >= box.top && y <= box.bottom
}

const block = (event: Event) => event.preventDefault()

export const transferList = definePrimitive({
  name: "transfer-list",
  options: {
    value: "value",
    defaultValue: "value",
    onValueChange: "callback"
  },
  controlled: ["value"],
  state: (options: TransferListOptions): State => ({
    value: options.value ?? options.defaultValue ?? [],
    availableSelected: [],
    assignedSelected: [],
    availableFocused: null,
    assignedFocused: null,
    drag: null
  }),
  sync: (options) =>
    options.value === undefined ? {} : { value: options.value },
  api: (context) => {
    const { store } = context
    const change = createChange(context)
    const typeahead = createTypeahead()

    const lastOrder: Record<Side, ReadonlyArray<string>> = {
      available: [],
      assigned: []
    }

    const createList = (side: Side) => {
      const roving = createRovingFocus<State, OptionProps>(context, {
        slot: optionSlot(side),
        key: focusedKey(side),
        // A selection only holds people still in this list, however they left.
        onItemsChange: () => {
          const here = new Set(roving.items().map((item) => item.key))
          const selected = store.get()[selectedKey(side)]
          const kept = selected.filter((key) => here.has(key))

          if (kept.length < selected.length) {
            store.set({ [selectedKey(side)]: kept })
          }
        }
      })

      const selection = createSelection<
        TransferListOptions,
        State,
        "availableSelected" | "assignedSelected",
        SelectionReason
      >(context, {
        key: selectedKey(side),
        set: (selected) => {
          store.set({ [selectedKey(side)]: selected })

          return true
        },
        order: () => roving.items().map((item) => item.key),
        multiple: () => true
      })

      const recovery = createFocusRecovery<OptionProps>({
        fallback: (lost) => {
          const items = roving.items()
          const order = lastOrder[side]
          const at = order.indexOf(lost.key)

          // The next person still here, or the last one.
          const neighbor = items.find((item) => order.indexOf(item.key) > at) ??
            items.at(-1)

          return neighbor === undefined
            ? context.element(optionSlot(other(side)), lost.key)
            : neighbor.el
        }
      })

      return { roving, selection, recovery }
    }

    const lists = {
      available: createList("available"),
      assigned: createList("assigned")
    }

    const people = () =>
      (["available", "assigned"] as const).flatMap((side) =>
        elements<OptionProps>(context, optionSlot(side)).map((option) => ({
          value: option.key,
          label: option.props.label ?? labelOf(option.el)
        }))
      )

    const keysOf = (side: Side) =>
      lists[side].roving.items().map((item) => item.key)

    /** The selected people in list order, or `fallback` when none are. */
    const picked = (side: Side, fallback?: string) => {
      const selected = store.get()[selectedKey(side)]
      const keys = keysOf(side).filter((key) => selected.includes(key))

      return keys.length > 0 || fallback === undefined ? keys : [fallback]
    }

    const request = (value: ReadonlyArray<string>, why: Why) => {
      lastOrder.available = keysOf("available")
      lastOrder.assigned = keysOf("assigned")
      change("value", value, why)
    }

    const move = (keys: ReadonlyArray<string>, to: Side, why: Why) => {
      const { value } = store.get()

      const next = to === "assigned"
        ? [...value, ...keys.filter((key) => !value.includes(key))]
        : value.filter((key) => !keys.includes(key))

      if (next.length === value.length) {
        return false
      }

      request(next, why)

      return true
    }

    // The bridge turns labels into keys, but only `setValue` refuses others.
    const known = (keys: string | ReadonlyArray<string>) => {
      const everyone = people()
      const asked = [keys].flat()

      const unknown = asked.find((key) =>
        !everyone.some(({ value }) => value === key)
      )

      if (unknown !== undefined) {
        const labels = everyone.map(({ label }) => label).join(", ")
        throw new Error(`No "${unknown}" in the lists. People: ${labels}.`)
      }

      return asked
    }

    /** Rejects with the status part's text when the app refuses the move. */
    const answered = async (before: ReadonlyArray<string>) => {
      // One frame: the Model has answered by then, and the bridge waits two. A
      // hidden page has no frames, so the bridge uses a longer timer there.
      await new Promise((resolve) => {
        if (document.hidden) {
          setTimeout(resolve, 0)
        } else {
          requestAnimationFrame(resolve)
        }
      })

      const status = context.element("status")

      if (
        store.get().value === before &&
        status?.hasAttribute("data-refused") === true
      ) {
        throw new Error(status.textContent)
      }
    }

    const moveFromCode = (keys: string | ReadonlyArray<string>, to: Side) => {
      const { value } = store.get()

      return move(known(keys), to, { reason: "imperative" })
        ? answered(value)
        : undefined
    }

    /** Arrow keys and typing: both only move focus, or extend with Shift. */
    const navigate = (side: Side, event: KeyboardEvent, el: HTMLElement) => {
      const { roving, selection } = lists[side]
      const moved = roving.keydown(event, el)

      if (moved?.shift === true) {
        selection.extend(moved.key, {
          from: moved.from,
          reason: "list-navigation",
          event
        })
      } else if (moved) {
        selection.setAnchor(moved.key)
      } else if (isTypeaheadKey(event)) {
        event.preventDefault()
        const items = roving.items()

        const index = typeahead(
          event.key,
          items.map((item) => item.props.label ?? labelOf(item.el)),
          items.findIndex((item) => item.el === el)
        )

        if (index !== -1) {
          roving.focus(items[index].key)
        }
      }
    }

    let stopDrag: (() => void) | undefined
    context.onDestroy(() => stopDrag?.())

    return {
      lists,
      people,
      setValue: (keys: ReadonlyArray<string>) => {
        const { value } = store.get()
        request(known(keys), { reason: "imperative" })

        return answered(value)
      },
      assign: (keys: string | ReadonlyArray<string>) =>
        moveFromCode(keys, "assigned"),
      unassign: (keys: string | ReadonlyArray<string>) =>
        moveFromCode(keys, "available"),
      moveSelected: (from: Side, why: Why) =>
        move(picked(from), other(from), why),

      press(side: Side, key: string, event?: Event) {
        const details = {
          reason: "item-press" as const,
          ...(event && { event })
        }

        if (event instanceof MouseEvent && event.shiftKey) {
          lists[side].selection.extend(key, {
            ...details,
            from: store.get()[focusedKey(side)]
          })
        } else {
          lists[side].selection.toggle(key, details)
        }
      },

      keydown(side: Side, event: KeyboardEvent, { key, el }: Target) {
        const { selection } = lists[side]

        if (event.key === "Enter") {
          event.preventDefault()
          move(picked(side, key), other(side), { reason: "move-key", event })

          return
        }

        if (event.key === " " && !typeahead.active()) {
          event.preventDefault()

          if (event.shiftKey) {
            selection.extend(key, { reason: "item-press", event })
          } else {
            selection.toggle(key, { reason: "item-press", event })
          }

          return
        }

        if (
          (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "a"
        ) {
          event.preventDefault()
          selection.toggleAll({ reason: "list-navigation", event })

          return
        }

        navigate(side, event, el)
      },

      pointerdown(side: Side, event: PointerEvent, { key, el }: Target) {
        // A finger scrolls the list, so touch moves people with the buttons.
        if (event.button !== 0 || event.pointerType === "touch") {
          return
        }

        stopDrag?.()

        const to = other(side)
        let preview: DragPreview | undefined

        // Safari selects the page's text as the pointer moves, and a press on
        // selected text starts the browser's own drag, which cancels this one.
        const doc = el.ownerDocument
        doc.addEventListener("selectstart", block)
        doc.addEventListener("dragstart", block)

        const release = bindDrag(el, event, {
          threshold: dragThreshold,
          cancelOnEscape: true,
          onStart: () => {
            const keys = store.get()[selectedKey(side)].includes(key)
              ? picked(side)
              : [key]

            preview = bindDragPreview(el, {
              x: event.clientX,
              y: event.clientY
            })
            preview.el.dataset["count"] = String(keys.length)
            store.set({ drag: { to, keys, over: false } })
          },
          onMove: ({ x, y }) => {
            preview?.move(x, y)
            const { drag } = store.get()
            const over = inside(context.element(to), x, y)

            if (drag && drag.over !== over) {
              store.set({ drag: { ...drag, over } })
            }
          },
          onEnd: (end, canceled) => {
            const { drag } = store.get()
            stopDrag?.()

            if (!canceled && drag?.over === true) {
              move(drag.keys, to, { reason: "drag", event: end })
            }
          }
        })

        stopDrag = () => {
          stopDrag = undefined
          release()
          doc.removeEventListener("selectstart", block)
          doc.removeEventListener("dragstart", block)
          preview?.remove()
          store.set({ drag: null })
        }
      }
    }
  },
  slots: (slot) => {
    const label = (side: Side) =>
      slot({ attrs: (_state, { id }) => ({ id: `${id}-${side}-label` }) })

    const list = (side: Side) =>
      slot({
        role: "listbox",
        keys: { none: "The focused option handles them." },
        attrs: (state, { id }) => ({
          "aria-labelledby": `${id}-${side}-label`,
          "aria-multiselectable": "true",
          "data-drop-target": state.drag?.to === side ? "" : undefined,
          "data-over": state.drag?.to === side && state.drag.over
            ? ""
            : undefined
        })
      })

    const option = (side: Side) =>
      slot<OptionProps>({
        role: "option",
        focus: "roving",
        props: { value: "string", label: "string" },
        attrs: (state, part) => {
          const selected = state[selectedKey(side)].includes(part.key)

          return {
            tabindex: part.api.lists[side].roving.tabIndex(state, part),
            "aria-selected": String(selected),
            "data-selected": selected ? "" : undefined,
            "data-dragging": state.drag?.keys.includes(part.key) === true
              ? ""
              : undefined
          }
        },
        press: ({ api, key }, event) => api.press(side, key, event),
        on: {
          keydown: (event, { api, key, el }) => {
            if (el) {
              api.keydown(side, event, { key, el })
            }
          },
          pointerdown: (event, { api, key, el }) => {
            if (el) {
              api.pointerdown(side, event, { key, el })
            }
          }
        },
        bind: (el, part) => {
          const { roving, recovery } = part.api.lists[side]
          const cleanups = [roving.bind(el, part), recovery.bind(el, part)]

          return () => cleanups.forEach((cleanup) => cleanup())
        }
      })

    const moveButton = (from: Side) =>
      slot({
        // `disabled` would drop focus to the page after each move.
        attrs: (state) => ({
          type: "button",
          "aria-disabled": state[selectedKey(from)].length === 0
            ? "true"
            : undefined
        }),
        press: ({ api }, event) =>
          api.moveSelected(from, { reason: "move-press", event })
      })

    return {
      root: slot({
        role: "group",
        attrs: (state) => ({ "data-dragging": state.drag ? "" : undefined })
      }),
      "available-label": label("available"),
      "assigned-label": label("assigned"),
      available: list("available"),
      assigned: list("assigned"),
      "available-option": option("available"),
      "assigned-option": option("assigned"),
      assign: moveButton("available"),
      unassign: moveButton("assigned"),
      status: slot<{ refused?: boolean }>({
        role: "status",
        props: { refused: "boolean" },
        attrs: (_state, { props }) => ({
          "data-refused": props.refused === true ? "" : undefined
        })
      })
    }
  },
  agent: {
    actions: ["assign", "unassign", "setValue"],
    closed: true,
    items: (api) => api.people()
  }
})
