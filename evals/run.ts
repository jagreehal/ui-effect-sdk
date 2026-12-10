/**
 * Gives a fresh coding agent each task in a clean app, with and without this
 * package's skill, then grades the result with a spec the agent never sees.
 * It runs Claude Code on your account: `--budget` caps each run in dollars.
 *
 *   pnpm eval --runs 2 --budget 5 --out /tmp/ui-effect-sdk-evals
 */
import { Schema } from "effect"
import { spawn } from "node:child_process"
import { cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises"
import * as path from "node:path"
import { parseArgs } from "node:util"

const root = path.join(import.meta.dirname, "..")
const tasks = path.join(import.meta.dirname, "tasks")

const { values } = parseArgs({
  options: {
    runs: { type: "string", default: "1" },
    budget: { type: "string", default: "5" },
    model: { type: "string", default: "claude-opus-5-5" },
    out: { type: "string" }
  }
})

if (values.out === undefined) {
  throw new Error("Pass --out: an empty directory outside this repository.")
}

const out = path.resolve(values.out)
const base = path.join(out, "base")

// What the agent may do without asking: edit its app and run its tools.
const allowed = [
  "Read",
  "Glob",
  "Grep",
  "Edit",
  "Write",
  "Skill",
  ...["pnpm", "node", "ls", "cat", "rg", "grep", "find", "head", "tail"].map(
    (command) => `Bash(${command} *)`
  )
].join(",")

/** Runs a command and returns its output, whatever its exit code. */
const run = (cwd: string, command: string, ...args: ReadonlyArray<string>) =>
  new Promise<{ readonly ok: boolean; readonly stdout: string }>(
    (resolve, reject) => {
      const child = spawn(command, args, {
        cwd,
        stdio: ["ignore", "pipe", "inherit"]
      })

      let stdout = ""

      child.stdout.on("data", (chunk) => {
        stdout += String(chunk)
      })
      child.on("error", reject)
      child.on("close", (code) => {
        resolve({ ok: code === 0, stdout })
      })
    }
  )

const must = async (cwd: string, command: string, ...args: Array<string>) => {
  const result = await run(cwd, command, ...args)

  if (!result.ok) {
    throw new Error(`${command} ${args.join(" ")} failed\n${result.stdout}`)
  }
}

/** The app the skill's setup.md describes, with this repo's package packed. */
const makeBase = async () => {
  await mkdir(path.join(base, "src"), { recursive: true })
  await mkdir(path.join(base, "e2e"))

  const setup = await readFile(
    path.join(root, "skills/ui-effect-sdk/references/setup.md"),
    "utf8"
  )

  for (
    const [, lang, name, code] of setup.matchAll(
      /^```(\w*) ?(.*)\n([\s\S]*?)^```$/gm
    )
  ) {
    if (lang === "ts" && name !== "") {
      await writeFile(path.join(base, name), code)
    } else if (lang === "json" && code.includes("compilerOptions")) {
      await writeFile(path.join(base, "tsconfig.json"), code)
    }
  }

  await writeFile(
    path.join(base, "package.json"),
    JSON.stringify({
      name: "app",
      private: true,
      type: "module",
      scripts: {
        check: "tsc --noEmit -p .",
        test: "vitest run",
        "test:e2e": "playwright test"
      }
    })
  )
  await writeFile(
    path.join(base, "pnpm-workspace.yaml"),
    "overrides:\n  ui-effect-sdk: file:./ui-effect-sdk.tgz\n"
  )
  await writeFile(
    path.join(base, "index.html"),
    "<!doctype html><html lang=\"en\"><body><div id=\"root\"></div><script type=\"module\" src=\"/src/main.ts\"></script></body></html>"
  )
  await must(root, "pnpm", "build")
  await must(
    root,
    "pnpm",
    "pack",
    "--out",
    path.join(base, "ui-effect-sdk.tgz")
  )

  for (const [, add] of setup.matchAll(/^pnpm (add .+)$/gm)) {
    if (!add.includes("ui-devtools")) {
      await must(base, "pnpm", ...add.split(" "))
    }
  }
}

// What Claude Code's and Playwright's JSON reports say about a run.
const decodeAgent = Schema.decodeUnknownSync(Schema.fromJsonString(
  Schema.Struct({
    total_cost_usd: Schema.Number,
    num_turns: Schema.Number,
    duration_ms: Schema.Number,
    subtype: Schema.String
  })
))

const decodeGrade = Schema.decodeUnknownSync(Schema.fromJsonString(
  Schema.Struct({
    stats: Schema.Struct({
      expected: Schema.Number,
      unexpected: Schema.Number
    })
  })
))

const skill = "node_modules/ui-effect-sdk/skills"

const attempt = async (
  { task, withSkill, n, port }: {
    readonly task: string
    readonly withSkill: boolean
    readonly n: number
    readonly port: number
  }
) => {
  const name = `${task}-${withSkill ? "skill" : "plain"}-${n}`
  const app = path.join(out, name)

  await cp(base, app, { recursive: true, verbatimSymlinks: true })

  // ui-sdk's own skill stays in both; only this package's differs.
  await cp(
    path.join(app, "node_modules/@ui-sdk/core/skills/ui-sdk"),
    path.join(app, ".claude/skills/ui-sdk"),
    { recursive: true, dereference: true }
  )

  if (withSkill) {
    await cp(
      path.join(app, skill, "ui-effect-sdk"),
      path.join(app, ".claude/skills/ui-effect-sdk"),
      { recursive: true, dereference: true }
    )
  } else {
    await rm(path.join(app, skill), { recursive: true })
  }

  // Each run gets its own port, so runs side by side don't test each other.
  const config = path.join(app, "playwright.config.ts")
  const source = await readFile(config, "utf8")

  await writeFile(config, source.replaceAll("5179", String(port)))

  const agent = await run(
    app,
    "claude",
    "-p",
    await readFile(path.join(tasks, task, "prompt.md"), "utf8"),
    "--model",
    values.model,
    "--setting-sources",
    "project",
    "--strict-mcp-config",
    "--permission-mode",
    "acceptEdits",
    "--permission-prompts",
    "none",
    "--allowedTools",
    allowed,
    "--max-budget-usd",
    values.budget,
    "--output-format",
    "json"
  )

  await writeFile(path.join(out, `${name}.json`), agent.stdout)

  const types = await run(app, "pnpm", "check")

  await writeFile(
    path.join(app, "e2e/grade.spec.ts"),
    await readFile(path.join(tasks, task, "grade.spec.ts"))
  )

  const graded = await run(
    app,
    "pnpm",
    "exec",
    "playwright",
    "test",
    "e2e/grade.spec.ts",
    "--project=chromium",
    "--reporter=json"
  )

  await writeFile(path.join(out, `${name}.grade.json`), graded.stdout)

  const { total_cost_usd: cost, num_turns: turns, duration_ms: ms, subtype } =
    decodeAgent(agent.stdout)

  const { expected, unexpected } = decodeGrade(graded.stdout).stats

  return {
    run: name,
    types: types.ok ? "pass" : "fail",
    graded: `${expected}/${expected + unexpected}`,
    cost: `$${cost.toFixed(2)}`,
    turns,
    minutes: (ms / 60_000).toFixed(1),
    ended: subtype
  }
}

await makeBase()

const plans = (await readdir(tasks)).flatMap((task) =>
  Array.from({ length: Number(values.runs) }, (_, n) => n + 1).flatMap((n) => [
    { task, withSkill: true, n },
    { task, withSkill: false, n }
  ])
)

const results = await Promise.all(
  plans.map((plan, i) => attempt({ ...plan, port: 5200 + i }))
)

await writeFile(
  path.join(out, "results.json"),
  JSON.stringify(results, null, 2)
)

console.table(results)
