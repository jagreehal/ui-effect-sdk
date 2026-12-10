Build a booking form in this Effect UI app, with ui-effect-sdk, mounted in `src/main.ts`. The Effect Model holds all of its state, and `update` decides every change.

- **City**: an autocomplete labelled "City". Typing opens matching suggestions from Amsterdam, Berlin, Dublin, Lisbon and Paris. Choosing one fills the field and closes the list. Any text is allowed.
- **Breakfast** and **Late checkout**: two switches with those names. Both start off. Late checkout needs breakfast: turning it on while breakfast is off is refused, and turning breakfast off turns late checkout off too.
- **Status**: an element with `data-testid="status"`. It shows "Late checkout needs breakfast." after a refusal, and other text after any other change.

A person uses it with the mouse or keyboard, and an AI agent through ui-sdk's agent bridge, put on `globalThis.agent`. The same rules apply to both. Style it with plain CSS so every control is visible. Test it, and get the typecheck and your tests passing.
