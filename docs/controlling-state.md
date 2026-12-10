---
title: Controlling state
description: "Combinators, typed and decoded values, text fields, and how update stays in charge."
---

# Controlling state

Each module mirrors an `@ui-sdk/web` entry and exports one binding per element,
named like ui-sdk's React parts. An element ui-sdk lets an app control has a
combinator for each key it controls, named after that key (`checked`,
`value`, `open`, `pressed`, `page`, `expanded`, ...). The handler gets the
requested value and `{ reason, source }`, where `source` is `"mouse"`,
`"keyboard"`, `"agent"` and so on. Return a message, or `undefined` to refuse.

**Untyped values.** A Select, Combobox, Calendar, Date Picker or Token Input
value isn't typed by ui-sdk, so its combinator takes a Schema that decodes
what the element sends:

```ts
Select(h).pipe(
  Select.value(Currency, model.currency, (currency) => Msg.Chose({ currency }))
)
```

**Narrowing.** `.as(schema, ...)` narrows a typed key, like a one-thumb Slider's
`number | number[]`:

```ts
Slider(h).pipe(
  Slider.value.as(Schema.Finite, model.amount, (amount) => Msg.Set({ amount }))
)
```

**Text fields.** `Input`, `PasswordInput` and `Textarea` take their native
control:

```ts
Input.text(h, {
  input: h.input.attr("aria-label", "Reference"),
  value: model.reference,
  onChange: (reference) => Msg.Typed({ reference })
})
```

`Autocomplete.text` does the same, and hands the input to `children`, as it
goes inside `AutocompleteInput`. Its `update` has to accept the text; one that
refuses some needs `Autocomplete.value`, which moves the caret to the end after
each edit.

**Several keys.** Pipe more than one combinator:
`Tree(h).pipe(Tree.value(...), Tree.expanded(...), Tree.checked(...))`.

## Your own elements

`controlled` and `decoded` bind a widget you built with `@ui-sdk/core` the same
way. Your agent's recipe is in the package, at
`skills/ui-effect-sdk/references/create-widget.md`: a whole stepper, from its
primitive to its binding.

## Who asked

The handler's second argument is `{ reason, source }`. `reason` says what
kind of change it is (`"input-change"`, `"clear-press"`, `"reset"`,
`"imperative"`, ...), and `source` who made it (`"mouse"`, `"keyboard"`,
`"agent"`, ...). Both are plain strings, so a message can carry them and
`update` can decide on them:

```ts
Switch.checked(model.notify, (on, { source }) => Msg.Toggled({ on, source }))
```

## How it keeps the Model in charge

| State                                                             | How                                                                                                                                                                                                                                               |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `value`, `checked`, `open`, `pressed`, `page`, ...                | The combinator writes the property and handles its change event with `preventDefault: "always"`. ui-sdk cancels its own change, `update` decides, and the render writes the result. ui-sdk fires no event for a property write, so nothing loops. |
| Text in `Input`, `PasswordInput`, `Textarea`, `Autocomplete.text` | The Model writes the native control, and the change isn't cancelled. Effect UI controls an input's value itself, so the caret stays where the person typed.                                                                                       |
| Search text (`query`) and a Command's highlighted `value`         | ui-sdk keeps it: it's mid-interaction state, like a list's highlight. A Command's `action` event reports what runs.                                                                                                                               |
| Focus, animation, popover placement                               | ui-sdk.                                                                                                                                                                                                                                           |
