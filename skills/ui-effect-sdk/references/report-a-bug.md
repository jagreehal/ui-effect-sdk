# Report a bug

Three projects meet in an app built this way, and a bug belongs to one of
them. Find which before you write anything. Nothing is posted until step 4,
and only after the user says yes to the exact text.

## 1. Find whose it is

Read the pages again first: the entry's page in
`node_modules/ui-effect-sdk/docs/components/<entry>.md`, ui-sdk's page in
`node_modules/@ui-sdk/web/docs/components/<entry>.md`, and the Effect UI guide
for the feature. If a page describes what you saw, it isn't a bug: fix the app.

Then take layers away until the bug goes or stays:

| It happens                                                                       | It belongs to                                                     |
| -------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| With the element in plain HTML and a few lines of script, no Effect UI           | ui-sdk: https://github.com/vercel-labs/ui                         |
| In an Effect UI component with plain elements (`h.button`, `h.input`), no ui-sdk | Effect UI: https://github.com/Effect-TS/effect                    |
| Only with the binding: a combinator, `controlled`, `decoded` or a generated file | ui-effect-sdk: tell the user, with the repro; it isn't public yet |
| Only in the app's code                                                           | The app: fix it                                                   |

- **Reproduce it away from the app**, in one small file with nothing from the
  app: for ui-sdk, an HTML page that imports the entry and sets the element's
  properties; for Effect UI, a Scene test. Assert what the docs say should
  happen, so it fails now and passes once fixed.
- **Read the installed versions** from `node_modules/@ui-sdk/web/package.json`
  and `node_modules/effect/package.json`, and the newest with
  `npm view @ui-sdk/web version` and `npm view effect version`. If the project
  is behind, say so: the fix may be out.
- A security bug never goes in a public issue. Point the user to the
  project's security policy and stop.

## 2. Look for an existing issue

```sh
gh issue list --repo vercel-labs/ui --state all --search "select popup closes"
gh issue list --repo Effect-TS/effect --state all --search "hydrate custom element"
```

- **An open issue matches**: give the user its link and stop. Offer a comment
  only when the repro adds something the issue lacks.
- **A closed issue matches**: a newer version likely has the fix. Go on only if
  it still happens on the newest, and link the closed issue.

## 3. Write it

For ui-sdk, follow the template in
`node_modules/@ui-sdk/core/skills/ui-sdk/references/report-a-bug.md`. For
Effect UI, use the same sections: package and version, minimal reproduction,
expected (quote the docs, with the page) and actual (the full error or the
failing assertion), and what you checked, one fact per line.

- Only the project's own parts in the repro: no product names, data, paths,
  URLs, keys or tokens from the app.
- Say how to verify it, not how to fix it.

## 4. Show it, then file it

Show the user the title and body as they'll be posted, and where: a public
issue on github.com/vercel-labs/ui or github.com/Effect-TS/effect, from their
GitHub account. **Never file without a yes to that text.** Write the body to a
file so quotes and backticks survive the shell, then:

```sh
gh issue create --repo vercel-labs/ui --title "<title>" --body-file <file>
```

Until it's fixed, keep the workaround, and in the app's tests assert the bug
exactly as it is today (see [testing.md](testing.md)), so the test fails when
the fix lands.
