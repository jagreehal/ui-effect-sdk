# Compose a styled component

The user wants a component in their app's look, like a styled Rating, Select
or Date Picker. Write it as a file the app owns, in the same shape as the
components in ui-effect-sdk's registry. ui-sdk keeps keyboard, focus, ARIA and
popups; the file adds classes; the Model keeps the state.

## 1. Check for one first

The registry has most of shadcn/ui's components and many more, listed in the
[gallery](https://jagreehal.github.io/ui-effect-sdk/docs/gallery) and in
`https://jagreehal.github.io/ui-effect-sdk/r/registry.json`. If the user wants
one of those and the project has shadcn's `components.json`, add it rather than
writing it:

```sh
pnpm dlx shadcn@latest add https://jagreehal.github.io/ui-effect-sdk/r/tree.json
```

Otherwise read one anyway before you write: `https://jagreehal.github.io/ui-effect-sdk/r/tree.json`
holds the whole file in `files[0].content`. Its imports start `@/registry/new-york/lib/`; in your app that's `@/lib/` (the CLI rewrites them). It's tested, and it's the shape
to copy.

## 2. Read the entry

Open `node_modules/ui-effect-sdk/docs/components/<entry>.md`:

- **Composition**: the parts and their order, like
  `ui-select > ui-select-trigger > button`. Write one styled part per
  element the user sees. Where the tree has a `template`, follow the page's
  **In Effect UI** note: the caller renders the copies (one `RatingItem` per
  star), so the styled part is still a function returning the element.
- **Styling hooks**: the `data-*` attributes each part sets. Your classes
  read these, like `data-checked:bg-primary`.
- **ui-sdk's own page**, `node_modules/@ui-sdk/web/docs/components/<entry>.md`:
  how the element behaves and looks, like a Rating's pointer preview and its
  CSS variables.
- **Bindings**: the combinators, like `Rating.value`. You re-export the root
  binding and leave the combinators to the caller.

## 3. Take the classes

- **With shadcn/ui's theme** (`components.json`, or `--primary` and
  `--ring` in the CSS): take the classes from
  `https://ui.shadcn.com/r/styles/base-nova/<name>.json` when shadcn has the
  component (its Base UI flavour reads the same `data-*` attributes as ui-sdk). Where shadcn has none, like Rating, take the closest one's
  classes (a Toggle's for a star) and use only theme colors (`bg-primary`, `text-muted-foreground`,
  `border-input`, `ring-ring/50`), so it follows the theme and dark mode.
  Where shadcn has one part and ui-sdk several, the classes go on the part
  that sets the attribute they read.
- **Without it**: use the project's own tokens or classes. The shape below
  doesn't change.

## 4. Write the file

Put it where the project keeps components: with shadcn's `components.json`,
its `ui` alias (usually `src/components/ui/<entry>.ts`). One file per entry:

- Re-export the root binding, so callers bind keys with `Switch.checked(...)`
  from the same import.
- Export each styled part as `(h, options: { class? } = {}) =>` the bound
  element, with `cn(base, options.class)`. It returns the element, so callers
  keep chaining `.attr`, `.pipe` and `.children`.
- Import the parts under another name (`SwitchThumb as SwitchThumbElement`)
  when your styled part takes the same name.
- Never call a combinator in the file. The Model is at the call site.
- For icons, use the project's: with shadcn-effect's init, `Icon(h, StarIcon)`
  from `@/lib/icon` and `@/lib/icons`. Never set `innerHTML`.

With shadcn's init, `cn` is `@/lib/utils`. A project without it can use a
plain join:

```ts cn.ts
export const cn = (...classes: ReadonlyArray<string | undefined>) =>
  classes.filter(Boolean).join(" ")
```

```ts switch.ts
import type { Html } from "effect/ui/html"
import { Switch, SwitchThumb as SwitchThumbElement } from "ui-effect-sdk/switch"
import { cn } from "./cn.ts"

/** Bind `Switch.checked` at the call site. Register `@ui-sdk/web/switch` once. */
export { Switch }

interface ClassOption {
  readonly class?: string | undefined
}

export const SwitchRoot = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  Switch(h).class(
    cn(
      "bg-input data-checked:bg-primary focus-visible:ring-ring/50 inline-flex h-[1.15rem] w-8 shrink-0 items-center rounded-full border border-transparent shadow-xs outline-none focus-visible:ring-[3px] data-disabled:cursor-not-allowed data-disabled:opacity-50",
      options.class
    )
  )

export const SwitchThumb = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  SwitchThumbElement(h).class(
    cn(
      "bg-background dark:data-checked:bg-primary-foreground pointer-events-none block size-4 rounded-full transition-transform data-checked:translate-x-[calc(100%-2px)]",
      options.class
    )
  )
```

The caller binds it like the plain one:

```ts switch-usage.ts
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Switch, SwitchRoot, SwitchThumb } from "./switch.ts"

const Msg = UiSchema.TaggedEnum({ ToggledEmail: { on: Schema.Boolean } })

export const Email = Html.component({
  name: "Email",
  model: Schema.Struct({ email: Schema.Boolean }),
  message: Msg
}).make({
  init: () => ({ email: true }),
  update: { ToggledEmail: ($, { on }) => $.evolve({ email: on }) },
  view: (h, model) =>
    SwitchRoot(h)
      .attr("aria-label", "Email")
      .pipe(Switch.checked(model.email, (on) => Msg.ToggledEmail({ on })))
      .children(SwitchThumb(h))
})
```

## 5. Tailwind rules

The registry's components follow these:

- **Write every class out in full.** Tailwind finds classes by reading the
  source, so a class built at runtime (``\``bg-\${color}\```, or a helper that
  prefixes classes) never gets CSS. Repeat the prefix instead: ``**:data-[slot=token-input-host]:rounded-md **:data-[slot=token-input-host]:bg-secondary`.
- **`flex` or `grid` overrides the `hidden` attribute.** ui-sdk hides
  collapsed groups and closed panels with `hidden`; a part with a display
  class needs `[&[hidden]]:hidden` too.
- **A wrapper part styles its native child.** `ui-select-trigger`,
  `ui-toggle`, the color picker's swatch items and other wrappers put
  `data-slot`, the state attributes and sometimes CSS variables on the
  `<button>` or `<input>` inside them. Style that child:
  `[&>button]:size-6 [&>button]:aria-selected:ring-2`, or put the classes on
  `h.button` in `.children(...)`.
- **Read the entry's CSS variables where ui-sdk sets them**, like the tree's
  `--tree-level` for indent: `ps-[calc(0.5rem+(var(--tree-level,1)-1)*1rem)]`.
- **Keep closed parts closed in server-rendered markup** with
  `not-[:defined]:hidden`, until ui-sdk defines the element and hides it.
- **Fit a finger.** Text fields and selects are `text-base md:text-sm`, because
  iOS zooms into a field under 16px. A control under 24px gets a wider hit area,
  `relative after:absolute after:-inset-1.5`.
- **Grow a popup from its trigger**: `origin-(--transform-origin)` with
  `transition-[opacity,scale] duration-150 ease-out`.
- **Keep a button still.** When its label changes, such as Pay to Paying, give it
  a `min-w-*` that fits the longest one. Put an error where it leaves the submit
  button in place.
- **Let long words wrap** in a card, row or message with `wrap-anywhere`.

## 6. Check it

1. **Typecheck** the project.
2. **Look at it in a browser**, in light and dark, and with every state the
   Styling hooks list: checked, open, highlighted, disabled, collapsed.
   Check that a hidden part is hidden and that each state looks different.
3. **Click every control** in a Playwright test, as [testing.md](testing.md)
   shows, and check the Model and the element agree after each click.

Report what you checked and what you couldn't.

A widget ui-sdk doesn't ship gets the same shape: build and bind it with
[create-widget.md](create-widget.md), then style its parts here.
