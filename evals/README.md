# Evaluation

`run.ts` gives a fresh Claude Code agent each task in a clean app with this
package packed and installed. Half the runs get this package's skill. The other
half don't, and its copy in `node_modules` is removed; they keep the package's
docs and types, and ui-sdk's own skill. Then `tasks/<task>/grade.spec.ts`, which
the agent never sees, tests the result in Chromium.

| Task          | What it needs                                                        |
| ------------- | -------------------------------------------------------------------- |
| `booking`     | Composing an Autocomplete and two Switches, with rules               |
| `seat-picker` | A new widget: a grid with its own keyboard, made with `@ui-sdk/core` |

```sh
pnpm eval --runs 2 --budget 5 --out /tmp/ui-effect-sdk-evals
```

It runs on your Claude account. `--runs` is per task and per half, so this is 8
runs, and `--budget` caps each one in dollars. Use an empty `--out` outside this
repository. CI doesn't run it.

## Results: 10 December 2026

claude-opus-5-5, two runs of each, $15.48 in all.

| Task          | Skill   | Typecheck | Hidden tests | Mean cost | Mean turns |
| ------------- | ------- | --------- | ------------ | --------- | ---------- |
| `booking`     | with    | 2 of 2    | 12 of 12     | $1.51     | 59         |
| `booking`     | without | 2 of 2    | 12 of 12     | $1.57     | 51         |
| `seat-picker` | with    | 2 of 2    | 12 of 12     | $2.03     | 73         |
| `seat-picker` | without | 2 of 2    | 12 of 12     | $2.64     | 94         |

- **What it shows:** an agent can compose these bindings and build a new widget
  from the package, its docs and ui-sdk's skill.
- **What it doesn't:** that this package's skill makes results more correct.
  Every run passed, so these tasks are too easy to tell. The lower cost on
  `seat-picker` is from two runs, too few to rely on.
- **Not compared:** building without ui-effect-sdk at all, or with other agents
  and models.
- **Found on the way, and fixed since with `Autocomplete.text`:** all four `booking` agents hit the same bug: with
  `Autocomplete.value`, typing in the middle of the text moves the caret to the
  end.
