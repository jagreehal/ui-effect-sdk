Build a seat picker widget in this Effect UI app, with ui-effect-sdk, and a demo that mounts it in `src/main.ts`. ui-sdk doesn't ship one: make it your own custom elements with `@ui-sdk/core`, bound to Effect UI, in its own files.

- **The grid**: `role="grid"` named "Seats", with rows A to C and seats 1 to 4. Each seat is a `role="gridcell"` named by its row and number, like "A1", with `aria-selected` set to `true` or `false`.
- **Keyboard**: the grid is one tab stop. Arrow keys move focus between seats in both directions, and stop at the edges. Space or Enter asks to select or clear the focused seat. A click does the same.
- **Rules**: the Effect Model holds the selected seats, and `update` decides every change. At most 3 seats can be selected, and B2 is taken. An element with `data-testid="status"` shows "Pick up to 3 seats." when a fourth is refused, "B2 is taken." when B2 is refused, and other text after any accepted change.
- **Agent**: ui-sdk's agent bridge, put on `globalThis.agent`, lists the widget with the label "Seats" and a `value` that is an array of seat names. Its `setValue` action replaces the selection, under the same rules, all or nothing.

Style it with plain CSS. Test it, and get the typecheck and your tests passing.
