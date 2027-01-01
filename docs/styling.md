---
title: Styling
description: "Style the elements with their state attributes, ui-sdk's example CSS or shadcn/ui's Tailwind classes."
---

# Styling

The bindings render ui-sdk's custom elements with no styles of their own. Style
them with CSS on the elements and their state attributes.

## Styling hooks

Each element sets `data-*` attributes for its state, like `data-checked`,
`data-open` or `data-highlighted`. Each [component page](components/README.md)
lists them under **Styling hooks**:

```css
ui-switch[data-checked] {
  background: var(--accent);
}
```

A part that wraps a native control, like `ui-select-trigger` around its
`<button>`, sets `data-slot` and its state attributes on that control, not on
itself. Style `ui-select-trigger > button[data-open]` or
`[data-slot="select-trigger"][data-open]`; `ui-select-trigger[data-open]`
never matches. The component pages name the element for each part, like
`ui-select-trigger > button`. With Tailwind, put the classes on the native
child: `SelectTrigger(h).children(h.button.class("data-open:bg-accent"))`.

## Motion

A popup, dialog or panel carries `data-starting-style` for its first frame and
`data-ending-style` while it closes. Style the hidden look on both and add a
transition. ui-sdk keeps the element on the page until the transition ends:

```css
[data-slot="popover-content"] {
  transform-origin: var(--transform-origin);
  transition: opacity 150ms cubic-bezier(0.23, 1, 0.32, 1);

  &:is([data-starting-style], [data-ending-style]) {
    opacity: 0;
  }

  @media (prefers-reduced-motion: no-preference) {
    transition-property: opacity, scale;

    &:is([data-starting-style], [data-ending-style]) {
      scale: 0.96;
    }
  }
}
```

The same in Tailwind:

```ts
PopoverContent(h).class(
  "origin-(--transform-origin) transition-[opacity,scale] duration-150 ease-out data-starting-style:opacity-0 data-ending-style:opacity-0 motion-safe:data-starting-style:scale-96 motion-safe:data-ending-style:scale-96"
)
```

- **Popups** grow from their trigger: ui-sdk sets `--transform-origin`. A
  dialog keeps the default center origin and can take 200ms.
- **Accordion and Collapsible panels** transition `height` between `0` and
  `var(--accordion-panel-height)` or `var(--collapsible-panel-height)`, with
  `overflow: hidden`.
- **Use transitions** over keyframes, so a popup closed halfway through opening
  turns back from where it is.
- **Skip motion** on suggestion lists, submenus and anything you open with a
  keyboard shortcut.
- **For reduced motion**, keep the fade and drop the movement.

## ui-sdk's example CSS

ui-sdk's repository styles every example
with plain CSS: shared tokens in `examples/styles/tokens.css` and
`examples/styles/base.css`, and one file per component in
`examples/components/<name>/<name>.css`. It targets the same elements and
attributes these bindings render, so you can copy it as a starting point.

## shadcn/ui's classes

ui-sdk sets the same state attributes as shadcn/ui's Base UI flavor:
`data-checked`/`data-unchecked`, `data-open`/`data-closed`, `data-disabled`,
`data-highlighted`, `data-selected`, `data-side`, `data-orientation` and
`data-starting-style`/`data-ending-style`. So shadcn's Tailwind classes go
straight onto the bindings. This is the Switch, with the classes of shadcn/ui's
Nova style:

```ts
import "@ui-sdk/web/switch"
import { Switch, SwitchThumb } from "ui-effect-sdk/switch"

const switchClass =
  "data-checked:bg-primary data-unchecked:bg-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 dark:data-unchecked:bg-input/80 shrink-0 rounded-full border border-transparent focus-visible:ring-3 aria-invalid:ring-3 data-[size=default]:h-[18.4px] data-[size=default]:w-[32px] data-[size=sm]:h-[14px] data-[size=sm]:w-[24px] peer group/switch relative inline-flex items-center transition-all outline-none after:absolute after:-inset-x-3 after:-inset-y-2 data-disabled:cursor-not-allowed data-disabled:opacity-50"

const thumbClass =
  "bg-background dark:data-unchecked:bg-foreground dark:data-checked:bg-primary-foreground rounded-full group-data-[size=default]/switch:size-4 group-data-[size=sm]/switch:size-3 group-data-[size=default]/switch:data-checked:translate-x-[calc(100%-2px)] group-data-[size=sm]/switch:data-checked:translate-x-[calc(100%-2px)] group-data-[size=default]/switch:data-unchecked:translate-x-0 group-data-[size=sm]/switch:data-unchecked:translate-x-0 pointer-events-none block ring-0 transition-transform"

Switch(h)
  .class(switchClass)
  .attrs({ "data-slot": "switch", "data-size": "default" })
  .attr("aria-label", "Airplane mode")
  .pipe(
    Switch.checked(model.airplaneMode, (on) => Msg.ToggledAirplaneMode({ on }))
  )
  .children(SwitchThumb(h).class(thumbClass).attr("data-slot", "switch-thumb"))
```

The classes need Tailwind v4 and shadcn/ui's theme variables (`--primary`,
`--input`, `--ring`, ...). In the light theme this site sets
`--muted-foreground: oklch(0.54 0 0)` and
`--destructive: oklch(0.52 0.225 27.325)`, a step darker than shadcn/ui's, so
text on muted and destructive tints reaches 4.5:1. Copy both into your theme. Take a component's classes from
`https://ui.shadcn.com/r/styles/base-nova/<name>.json`. Where shadcn's component is one part and ui-sdk's is several, or
the other way round, the classes move to the matching part: the element its component page names
under Styling hooks, which for a wrapper part is its native child.

For Tree, Token Input and Color Picker, the [Registry](registry.md) has these
classes written out: add a component with the shadcn CLI and you own the file.
