# Skills

These skills help you and your agent work on ui-effect-sdk itself. Each one is
a folder with a `SKILL.md` in plain Markdown, so it works in any agent harness.

| Skill                                                     | Use it when                                                            | How to run it                                                 | What it does                                                                                                                                                         |
| --------------------------------------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`ui-effect-sdk-upgrade`](ui-effect-sdk-upgrade/SKILL.md) | A new ui-sdk or Effect release is out, or you're asked to bump either. | `/ui-effect-sdk-upgrade`, or ask "upgrade ui-sdk to beta.25". | Bumps the packages together, regenerates, handles the upgrade report and decoded keys, covers new keys in the contract suite, runs every check and updates the docs. |
| [`ui-effect-sdk-demo`](ui-effect-sdk-demo/SKILL.md)       | You add or change a docs-site demo or a home page showcase card.       | `/ui-effect-sdk-demo`, or ask for a demo of an entry.         | Starts from the closest demo, keeps every rule in `update` visible, adds the e2e test that clicks every control, and checks the page in light, dark and mobile.      |

The skills live in `.agents/skills/`, and `.claude/skills` links to the same
folder for Claude Code. Type a skill's name as a slash command, or describe
the task and the skill loads on its own. In a harness that doesn't load
skills, ask your agent to read the skill's `SKILL.md` and follow it.

pnpm links the skills that installed packages ship, like `ui-sdk`, into this
folder too; `.gitignore` here keeps them out of git.

Building an app with ui-effect-sdk rather than working on it? The skill for
that is [`ui-effect-sdk`](../../skills/ui-effect-sdk/SKILL.md), shipped in the
package.
