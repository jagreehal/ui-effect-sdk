# Style it

The bindings render ui-sdk's custom elements with no styles of their own.
Style the elements and their state attributes with CSS or Tailwind. The full
page is `node_modules/ui-effect-sdk/docs/styling.md`.

## Styling hooks

Each part sets `data-*` attributes for its state. The entry's page,
`docs/components/<entry>.md`, lists them under **Styling hooks**:

```css
ui-switch[data-checked] {
  background: var(--accent);
}
```

A part that wraps a native control (`ui-select-trigger`, `ui-tabs-tab`,
`ui-toggle`, `ui-input`, most trigger and close parts) puts `data-slot` and
its state attributes on the `<button>`, `<input>` or `<a>` inside it, never
on itself. The page names that element, like `ui-select-trigger > button`.
Style it, or `[data-slot="select-trigger"]`, and put Tailwind classes on the
native child: `SelectTrigger(h).children(h.button.class("data-open:bg-accent"))`.

Never write inline styles for state, and never target generated ids.

## Motion

Put the hidden look on `data-starting-style` and `data-ending-style`, and a
transition on the element. ui-sdk waits for the transition before it hides the
element. The **Motion** section of `node_modules/ui-effect-sdk/docs/styling.md`
has the CSS and the Tailwind classes.

- Popups: `opacity` and `scale: 0.96`, 150ms, with
  `transform-origin: var(--transform-origin)`. Dialogs: 200ms from the center.
- Accordion and Collapsible panels: `height`, to
  `var(--accordion-panel-height)` or `var(--collapsible-panel-height)`.
- Name the properties you transition. Use transitions over keyframes, so a
  popup can turn back halfway.
- Skip motion on suggestion lists, submenus and anything a shortcut opens.
- With `prefers-reduced-motion: reduce`, keep the fade and drop the movement.

## ui-sdk's CSS

- `@ui-sdk/core/web.css` gives every element an optional default look. Read
  ui-sdk's `node_modules/@ui-sdk/core/skills/ui-sdk/references/styles.md`
  before you use it: it draws icons and sets sizes you can't see in the markup.
- ui-sdk's repository (https://github.com/vercel-labs/ui) styles its examples
  with plain CSS: tokens in `examples/styles/`, and one file per component in
  `examples/components/<name>/<name>.css`. They target the same elements and
  attributes, so copy one as a starting point.

## shadcn/ui's classes

ui-sdk sets the same state attributes as shadcn/ui's Base UI flavour
(`data-checked`/`data-unchecked`, `data-open`/`data-closed`,
`data-disabled`, `data-highlighted`, `data-selected`, `data-side`,
`data-orientation`, `data-starting-style`/`data-ending-style`), so its
Tailwind classes go straight onto the bindings.

1. Take the component's classes from
   `https://ui.shadcn.com/r/styles/base-nova/<name>.json`.
2. Put them on the matching part. Where shadcn has one part and ui-sdk several,
   or the other way round, the classes go to the element that carries the
   attribute they read: the one the entry's Styling hooks name, which for a
   wrapper part is its native child.
3. The classes need Tailwind v4 and shadcn/ui's theme variables (`--primary`,
   `--input`, `--ring`, ...).

## A styled component

A styled component is a file of functions that take `h` and an optional
`class` and return the bound element, so callers keep chaining `.pipe` and
`.children`. [compose-component.md](compose-component.md) writes one, in the
shape of ui-effect-sdk's registry.

## Check it in a browser

Check colour in a real browser, in light and dark: text needs 4.5:1 against
what's behind it, and control edges, focus rings and state fills 3:1.
