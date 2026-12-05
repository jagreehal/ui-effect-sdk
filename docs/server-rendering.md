---
title: Server rendering
description: "Render on the server and hydrate in the browser, then define the elements."
---

# Server rendering

`HtmlServer.renderToHtml` renders the bindings like any other element, and
`HtmlHydrate.hydrate` adopts them. **Define ui-sdk's elements after hydration
has started**, not before:

```ts
Layer.launch(HtmlHydrate.hydrate(App, {}, root, state)).pipe(Effect.runFork)

await Promise.all([import("@ui-sdk/web/select"), import("@ui-sdk/web/switch")])
```

If ui-sdk upgrades the server's markup first, it adds attributes to nodes that
hydration then replaces, and the replacements are left unwired: no roles, no
ARIA. `example/src/ssr-main.ts` shows the order, and the Payment suite runs
on the server-rendered page too.
