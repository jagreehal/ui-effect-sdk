# Make it agent-ready

ui-sdk ships an agent bridge. An agent reads the page's components with
`snapshot()` and changes them with `act()`, through each element's own api.
The element fires the same change event a person's click does, with
`source: "agent"`, so every agent action goes through your `update`.

ui-sdk's checklist covers what makes a control findable: a name on every
control, only ui-sdk parts for what an agent should use, and
`data-agent-confirm`, `data-agent-secret` and `data-agent-hidden`. Read it in
`node_modules/@ui-sdk/core/skills/ui-sdk/references/agent-ready.md`, and the
bridge's API in `node_modules/@ui-sdk/web/docs/agents.md`. This page adds what
changes with Effect UI.

## Create the bridge

Create it once, in the browser, from `@ui-sdk/web/agent`:

```ts agent.ts
import { createAgent } from "@ui-sdk/web/agent"

export const agent = createAgent()

export const chooseEuros = () =>
  agent.act({
    steps: [{ ref: "Payment currency", action: "setValue", args: ["EUR"] }]
  })
```

`agent.snapshot()` lists the components: each has a `ref`, its `component`
kind, its `label` (from the label part or `aria-label`), its state (`value`,
`checked`, `open`, ...) and the `actions` an agent can call: usually a
`set<Key>` for each controlled key, like `setValue` or `setChecked`, plus a
few of the component's own, like `clear`:

```json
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
```

`agent.act({ steps })` runs steps in order; a step finds its component by
label or ref. With server rendering, create it in the browser entry only.
`node_modules/ui-effect-sdk/docs/agents.md` has a full snapshot and an
`act` result.

## What changes with Effect UI

- **`update` decides for the agent too.** An agent's change is a message like
  any other. Refuse it by returning `$.model`, or clamp or rewrite it; the
  element shows the Model's value.
- **Carry `source` when agents get other rules**:
  `(on, { source }) => Message.ToggledMentions({ on, source })`, then
  `source === "agent"` in `update`.
- **A refused or clamped step fails the call.** When the component doesn't
  end up with the requested value, `act` returns `ok: false` and skips the
  steps after it in that call. Check `ok`, then read the next `snapshot()`;
  don't trust the error's reason, which can blame the wrong thing (a clamp
  reads "it moves in steps of 1").
- **Say what `update` did.** Write each refusal or clamp to a status line, so
  the person watching sees why nothing changed.
- **The next snapshot reads the Model.** After a refused or rewritten change,
  `snapshot()` shows what `update` kept, not what the agent asked for.
- **Bind state through combinators, not DOM listeners.** An agent calls the
  element's api, so a `click` or `keydown` handler never sees its change.

## Prove it with a test

The Playwright test in [testing.md](testing.md) acts as the agent on every
control the task names, including a step `update` refuses, and after each one
checks that the element, the Model and the agent's snapshot agree.
