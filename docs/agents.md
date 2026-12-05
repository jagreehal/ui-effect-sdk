---
title: Agents
description: "ui-sdk's agent bridge, and refusing or rewriting what an agent asks for."
---

# Agents

ui-sdk ships an agent bridge: an agent reads a page's components and acts on
them through each element's own api. It fires the same change events a person
does, with `source: "agent"`, so every agent action goes through your
`update` like a click.

```ts
import { createAgent } from "@ui-sdk/web/agent"

const agent = createAgent()

agent.snapshot() // the components on the page, their refs and actions
await agent.act({
  steps: [{ ref: "Payment currency", action: "setValue", args: ["EUR"] }]
})
```

The examples in the ui-effect-sdk repository put it on `globalThis.agent`
(`example/src/main.ts`).

## What `snapshot()` returns

One entry per component: a `ref`, the `component` kind, the `actions` an
agent can call on it, its `label` and its state. The label comes from the
label part (`ui-select-label`, `ui-field-label`) or from `aria-label`, so
name every control. State is the element's controlled keys, plus what an
agent needs to act, like a slider's `min`, `max` and `step`. A Select,
Switch and Slider, captured in Chromium:

```json
[
  {
    "ref": "c1",
    "component": "select",
    "actions": ["setOpen", "setValue", "clear", "setQuery"],
    "label": "Role",
    "open": false,
    "value": "viewer",
    "query": ""
  },
  {
    "ref": "c2",
    "component": "switch",
    "actions": ["setChecked"],
    "label": "Email notifications",
    "checked": true
  },
  {
    "ref": "c3",
    "component": "slider",
    "actions": ["setValue"],
    "label": "Daily digest hour",
    "value": 9,
    "min": 0,
    "max": 23,
    "step": 1
  }
]
```

A step's `ref` is the label or the `ref`, and its `action` is one of that
entry's `actions`: usually a `set<Key>` for each controlled key, like
`setValue`, `setChecked` or `setOpen`, and some of the component's own, like
`clear`. Read them from the snapshot; ui-sdk's
`node_modules/@ui-sdk/web/docs/agents.md` describes each.

## What `act()` returns

`act` runs its steps in order and returns `ok`, the `steps` it ran and the
`values` it read afterwards. A step whose component doesn't end up with the
requested value fails: `ok` is `false`, `error` names the step, and the steps
after it in that call don't run. That covers a change `update` refused and
one it clamped or rewrote:

```json
{
  "ok": false,
  "error": {
    "step": 0,
    "message": "setValue on Role (c1) didn't take: it is still \"viewer\". Send it again with the step after it, 2 steps in one call."
  },
  "steps": [],
  "values": { "c1 Role": "viewer", "c2 Email notifications": true }
}
```

Check `ok`, then read the next `snapshot()` for what the page holds. Don't
rely on the message's reason: for a value `update` clamped, it can blame
something else, like "took 6, not 3: it moves in steps of 1", when the step
was 1 and `update` clamped 3 to 6.

## Refuse, clamp or rewrite

`update` decides, and the element shows the Model's answer. Pass `source` into
the message to treat agents differently:

```ts
Select.value(
  Currency,
  model.currency,
  (currency, { source }) => Msg.ChoseCurrency({ currency, source })
)
```

The Payment example's e2e suite in the ui-effect-sdk repository,
`example/e2e/payment.spec.ts`, shows each case: an agent setting a currency
it may not use is refused, an amount over the limit is clamped, and a
reference is rewritten to upper case. Each of those `act` calls returns
`ok: false`, and the agent's next `snapshot()` reads the Model's value, not
the one it asked for.
