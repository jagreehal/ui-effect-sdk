import { execFileSync } from "node:child_process"
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync
} from "node:fs"
import { basename, dirname, join, relative, resolve } from "node:path"
import { describe, expect, it } from "vitest"

// The skills an agent reads: the one the package ships, and the contributors'.
const roots = ["skills", ".agents/skills"]

// Skips symlinks: .agents/skills also holds links to installed packages' skills.
const markdown = (dir: string): Array<string> =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)

    if (entry.isDirectory()) {
      return markdown(path)
    }

    return entry.isFile() && entry.name.endsWith(".md") ? [path] : []
  })

const files = roots.flatMap((root) => markdown(root))
const skills = files.filter((file) => basename(file) === "SKILL.md")

const fence = /^```(\w*) ?(.*)\n([\s\S]*?)^```$/gm

// The package ships only these, so a link from a shipped page must stay inside them.
const shipped: ReadonlyArray<string> = JSON.parse(
  readFileSync("package.json", "utf8")
).files

describe("shipped docs and skills", () => {
  it.each([...markdown("docs"), ...markdown("skills")])(
    "%s links only to shipped files",
    (file) => {
      const text = readFileSync(file, "utf8").replaceAll(fence, "")

      const outside = [...text.matchAll(/\]\(([^)\s#]+)[^)\s]*\)/g)].flatMap((
        [, link = ""]
      ) => {
        if (/^[a-z]+:/.test(link)) {
          return []
        }

        const path = relative(".", resolve(dirname(file), link))

        return shipped.some((root) =>
            path === root || path.startsWith(`${root}/`)
          )
          ? []
          : [link]
      })

      expect(outside).toEqual([])
    }
  )
})

describe("skills", () => {
  it("finds the skills", () => {
    expect(skills).toContain("skills/ui-effect-sdk/SKILL.md")
  })

  it.each(skills)(
    "%s has a name matching its folder and a description",
    (file) => {
      const front = /^---\n([\s\S]*?)\n---\n/.exec(readFileSync(file, "utf8"))
        ?.[1]

      expect(front, "frontmatter").toBeDefined()
      expect(/^name: (.+)$/m.exec(front ?? "")?.[1]).toBe(
        basename(dirname(file))
      )
      expect(/^description: (.{40,})$/m.exec(front ?? "")?.[1]).toBeDefined()
    }
  )

  it.each(files)("%s links only to files that exist", (file) => {
    const text = readFileSync(file, "utf8").replaceAll(fence, "")

    // A link's path, without its #anchor; a bare #anchor has none.
    const missing = [...text.matchAll(/\]\(([^)\s#]+)[^)\s]*\)/g)].flatMap((
      [, link]
    ) =>
      /^[a-z]+:/.test(link) || existsSync(resolve(dirname(file), link))
        ? []
        : [link]
    )

    expect(missing).toEqual([])
  })

  // Each ```ts fence is a whole module. A fence named like ```ts main.ts is
  // written under that name, so other fences can import it.
  it("type-checks every TypeScript example", () => {
    const dir = ".skill-snippets"

    rmSync(dir, { recursive: true, force: true })
    mkdirSync(dir)

    try {
      const names = new Set<string>()

      for (const file of files) {
        let n = 0

        for (
          const [, lang, name, code] of readFileSync(file, "utf8").matchAll(
            fence
          )
        ) {
          if (lang !== "ts") {
            continue
          }

          const out = name === "" ? `${basename(file, ".md")}-${++n}.ts` : name

          expect(names.has(out), `two examples named ${out}`).toBe(false)
          names.add(out)
          writeFileSync(join(dir, out), code)
        }
      }

      writeFileSync(
        join(dir, "tsconfig.json"),
        JSON.stringify({ extends: "../tsconfig.json", include: ["*.ts"] })
      )

      let output = ""

      try {
        execFileSync(join("node_modules", ".bin", "tsc"), ["-p", dir], {
          encoding: "utf8"
        })
      } catch (error) {
        output = error instanceof Error && "stdout" in error
          ? String(error.stdout)
          : String(error)
      }

      expect(output).toBe("")
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  }, 120_000)
})
