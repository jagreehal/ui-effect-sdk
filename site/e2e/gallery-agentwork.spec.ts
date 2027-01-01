import { pageAt } from "../registry/new-york/ui/web-preview.ts"
import { expect, openDemo, test } from "./fixtures.ts"

test("trace opens and closes a step, and a replay starts over", async ({ page }) => {
  const panel = await openDemo(page, "trace")
  const thought = panel.getByRole("button", { name: /^Thought/ })
  await expect(thought).toHaveAttribute("aria-expanded", "false")
  await thought.press("Enter")
  await expect(panel.getByText(/the last commit is the place to start/))
    .toBeVisible()
  await panel.getByRole("button", { name: "Used 2 sources" }).click()
  await expect(panel.getByRole("link", { name: /multi-stage builds/ }))
    .toBeVisible()
  await panel.getByRole("button", { name: "Replay" }).click()
  await expect(panel.getByText("Thinking", { exact: true })).toBeVisible()
  await expect(panel.getByText(/Install python3/)).toHaveCount(0)
  await expect(panel.getByRole("button", { name: /Failed to run docker/ }))
    .toHaveAttribute("aria-expanded", "true")
  await expect(panel.getByText(/go back to the full image\.$/)).toBeVisible()
  // A replay forgets what the reader opened.
  await expect(thought).toHaveAttribute("aria-expanded", "false")
})

test("tool runs each call, then opens the failure", async ({ page }) => {
  const panel = await openDemo(page, "tool")
  await panel.getByRole("button", { name: "Failed to run psql --version" })
    .click()
  await expect(panel.getByText("command not found: psql")).toBeHidden()
  await panel.getByRole("button", { name: "Replay" }).click()
  await expect(panel.getByText("Running docker --version")).toBeVisible()
  await expect(panel.getByText("Running psql --version")).toBeVisible()
  await expect(panel.getByText("command not found: psql")).toBeVisible()
  // Refused calls have nothing to open.
  await expect(panel.getByText("Denied brew install postgresql")).toBeVisible()
  await expect(panel.getByRole("button", { name: /Denied/ })).toHaveCount(0)
  // Nor has a call that printed nothing.
  await expect(panel.getByText("Ran mkdir -p data")).toBeVisible()
  await expect(panel.getByRole("button", { name: /mkdir/ })).toHaveCount(0)
})

test("terminal follows its output, until the reader scrolls up", async ({ page }) => {
  const panel = await openDemo(page, "terminal")
  await panel.getByRole("button", { name: "Replay" }).click()
  await expect(panel.getByText("Running pnpm typecheck")).toBeVisible()
  const output = panel.getByRole("region", { name: "Output of pnpm test" })
  await expect(output).toContainText("weather.test.ts")

  const gap = () =>
    output.evaluate((node) =>
      node.scrollHeight - node.clientHeight - node.scrollTop
    )

  await expect.poll(gap).toBeLessThan(9)
  await expect(output).toContainText("rounds a half cent")
  await output.evaluate((node) => node.scrollTo({ top: 0 }))
  await expect(output).toContainText("44 passed")
  expect(await output.evaluate((node) => node.scrollTop)).toBe(0)
  await expect(
    panel.getByRole("button", { name: "pnpm test exited with code 1" })
  )
    .toHaveAttribute("aria-expanded", "true")
  // It folds once it passes.
  await expect(panel.getByRole("button", { name: "Ran pnpm typecheck" }))
    .toHaveAttribute("aria-expanded", "false")

  // Folded while it finishes, it still opens on the newest line.
  await panel.getByRole("button", { name: "Replay" }).click()
  await panel.getByRole("button", { name: "Running pnpm test" }).click()

  const failed = panel.getByRole("button", {
    name: "pnpm test exited with code 1"
  })

  await expect(failed).toHaveAttribute("aria-expanded", "false")
  await failed.click()
  await expect(output).toBeVisible()
  await expect.poll(gap).toBeLessThan(9)
})

test("task opens while it runs and folds after", async ({ page }) => {
  const panel = await openDemo(page, "task")
  await panel.getByRole("button", { name: "Replay" }).click()
  await expect(panel.getByRole("button", { name: "Finding the footer" }))
    .toHaveAttribute("aria-expanded", "true")
  const updated = panel.getByRole("button", { name: "Updated the links" })
  await expect(updated).toHaveAttribute("aria-expanded", "false")
  await updated.click()
  await expect(panel.getByText("Checked Footer.test.ts")).toBeVisible()
})

test("plan counts its steps and names the one in progress", async ({ page }) => {
  const panel = await openDemo(page, "plan")
  await panel.getByRole("button", { name: "Replay" }).click()
  const plan = panel.getByRole("button", { name: /^Plan: local times/ })
  await expect(plan).toContainText("1 of 4 done")
  await expect(panel.getByRole("listitem").nth(1)).toContainText("In progress:")
  await expect(panel.getByRole("listitem").nth(3)).toContainText("Not started:")
  await plan.click()
  await expect(panel.getByRole("listitem")).toHaveCount(0)
})

test("queue moves items from to do to completed", async ({ page }) => {
  const panel = await openDemo(page, "queue")
  await panel.getByRole("button", { name: "Replay" }).click()
  await expect(panel.getByRole("button", { name: "4 to do" })).toBeVisible()
  await expect(panel.getByRole("button", { name: "1 completed" })).toBeVisible()
  // What waits isn't marked done.
  await expect(
    panel.getByRole("listitem")
      .filter({ hasText: "Write the currency to the CSV export" })
      .locator("[data-status]")
  ).toHaveAttribute("data-status", "pending")
  await panel.getByRole("button", { name: "3 to do" }).click()
  await expect(panel.getByText("Write the currency to the CSV export"))
    .toBeHidden()
  await expect(panel.getByRole("button", { name: "4 completed" })).toBeVisible()
  await expect(panel.getByRole("button", { name: /to do/ })).toHaveCount(0)
})

test("subagent shows its calls, then what it found", async ({ page }) => {
  const panel = await openDemo(page, "subagent")
  await panel.getByRole("button", { name: "Replay" }).click()
  await expect(panel.getByText("Running the research subagent")).toBeVisible()
  await expect(panel.getByText(/restarts the whole batch/)).toHaveCount(0)
  await panel.getByRole("button", { name: /^Ran rg -l/ }).click()
  await expect(panel.getByText("src/routes/bookings.ts")).toBeVisible()
  await expect(panel.getByText(/restarts the whole batch/)).toBeVisible()
  await expect(panel.getByRole("button", { name: /Ran the research subagent/ }))
    .toContainText("36s")
})

test("stack trace folds the framework's frames", async ({ page }) => {
  const panel = await openDemo(page, "stack-trace")
  await expect(panel.getByRole("listitem")).toHaveText([
    "formatArrival in /app/src/arrivals.ts:42",
    "/app/src/board.ts:17",
    "renderBoard in /app/src/board.ts:16"
  ])
  const frames = panel.getByRole("region", { name: "Framework frames" })
  await expect(frames).toBeHidden()
  await panel.getByRole("button", { name: "4 framework frames" }).click()
  await expect(frames).toContainText("Layer.handle in /app/node_modules/router")
})

test("test results open onto suites and failures", async ({ page }) => {
  const panel = await openDemo(page, "test-results")
  await panel.getByRole("button", { name: "berths.test.ts, 2 tests" }).click()
  await expect(panel.getByText("lists the free berths")).toBeVisible()
  await panel.getByRole("button", { name: /^Failed frees the berth/ }).click()
  await expect(panel.getByText(/AssertionError/)).toBeHidden()
  await panel.getByRole("button", { name: "Ran 5 tests, 1 failed" }).click()
  await expect(panel.getByText("lists the free berths")).toBeHidden()
})

test("agent opens tools one at a time or all at once", async ({ page }) => {
  const panel = await openDemo(page, "agent")
  await panel.getByRole("button", { name: "Read the tide table" }).press(
    "Enter"
  )
  await expect(panel.getByRole("region", { name: "Input of read_tides" }))
    .toBeVisible()
  await expect(panel.getByRole("region", { name: "Input of find_berth" }))
    .toBeHidden()
  await panel.getByRole("button", { name: "Expand all" }).click()
  await expect(panel.getByRole("region", { name: "Input of find_berth" }))
    .toBeVisible()
  await panel.getByRole("button", { name: "Collapse all" }).click()
  await expect(panel.getByRole("region", { name: /^Input of/ })).toHaveCount(0)
})

test("artifact copies, downloads, rewrites and closes", async ({ context, page }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  const panel = await openDemo(page, "artifact")
  await panel.getByRole("button", { name: "Copy" }).click()
  await expect(panel.getByRole("status")).toHaveText("Copied")
  expect(await page.evaluate(() => navigator.clipboard.readText()))
    .toContain("def hours_to_cross")

  const download = page.waitForEvent("download")
  await panel.getByRole("button", { name: "Download" }).click()
  expect((await download).suggestedFilename()).toBe("crossing.py")

  await panel.getByRole("button", { name: "Write it again" }).click()
  await expect(panel.getByRole("status")).toHaveText("Writing")
  // Half a file can't be copied.
  await expect(panel.getByRole("button", { name: "Copy" })).toBeDisabled()
  await expect(panel.getByRole("button", { name: "Copy" })).toBeEnabled()
  await expect(panel.getByRole("region", { name: "crossing.py" }).last())
    .toContainText("m can cross at")

  await panel.getByRole("button", { name: "Close" }).press("Enter")
  const reopen = panel.getByRole("button", { name: "Open crossing.py" })
  await expect(reopen).toBeFocused()
  await reopen.click()
  await expect(panel.getByRole("button", { name: "Copy" })).toBeVisible()
})

test("commit folds its files and copies the whole hash", async ({ context, page }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  const panel = await openDemo(page, "commit")
  const files = panel.getByRole("button", { name: /^Changed files in/ })
  await files.click()
  await expect(panel.getByText("src/booking/hold.ts")).toBeHidden()
  await files.press("Enter")
  await expect(panel.getByText("src/booking/hold.ts")).toBeVisible()
  await panel.getByRole("button", { name: "Copy the commit's hash" }).click()
  await expect(panel.getByRole("status")).toContainText("40 characters")
  expect(await page.evaluate(() => navigator.clipboard.readText()))
    .toMatch(/^7c41e0b[0-9a-f]{33}$/)
})

test("a blocked clipboard says so", async ({ page }) => {
  await page.addInitScript(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error("blocked"))
  })
  const panel = await openDemo(page, "commit")
  await panel.getByRole("button", { name: "Copy the commit's hash" }).click()
  await expect(panel.getByRole("status")).toHaveText(
    "The browser blocked the clipboard."
  )
})

test("environment variables stay out of the page until shown", async ({ context, page }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])

  // The page prints the demo's source below, so look at the demo alone.
  const panel = await openDemo(page, "environment-variables")
  await expect(panel.getByText("DATABASE_URL")).toBeVisible()
  expect(await panel.innerHTML()).not.toContain("not-a-password")
  const toggle = panel.getByRole("switch", { name: "Show values" })
  await toggle.press("Space")
  await expect(panel.getByText(/not-a-password/)).toBeVisible()
  await toggle.click()
  await expect(panel.getByText(/not-a-password/)).toHaveCount(0)
  expect(await panel.innerHTML()).not.toContain("not-a-password")

  await panel.getByRole("button", { name: "Copy the value of DATABASE_URL" })
    .click()
  await expect(panel.getByRole("status")).toHaveText("Copied DATABASE_URL.")
  expect(await page.evaluate(() => navigator.clipboard.readText()))
    .toContain("not-a-password")
  await expect(
    panel.getByRole("button", { name: "Copy the value of MAIL_FROM" })
  ).toBeDisabled()
})

test("file tree folds folders and picks a file", async ({ page }) => {
  const panel = await openDemo(page, "file-tree")
  const zones = panel.getByRole("button", { name: /^zones\.ts/ })
  await zones.click()
  await expect(zones).toHaveAttribute("aria-current", "true")
  await expect(panel.getByRole("status")).toContainText(
    "finds a port's time zone"
  )
  await panel.getByRole("button", { name: "lib", exact: true }).press("Enter")
  await expect(zones).toBeHidden()
  await panel.getByRole("button", { name: "src", exact: true }).click()
  await expect(panel.getByRole("button", { name: /^board\.ts/ })).toBeHidden()
})

test("generated image refuses a blank prompt, stops and finishes", async ({ page }) => {
  const panel = await openDemo(page, "generated-image")
  const prompt = panel.getByRole("textbox", { name: "Prompt" })
  await prompt.fill("  ")
  await panel.getByRole("button", { name: "Generate" }).click()
  await expect(panel.getByRole("status")).toHaveText("Write a prompt first.")
  await expect(panel.getByRole("img", { name: "Dunes under a low sun" }))
    .toBeVisible()

  await prompt.fill("A lighthouse in fog")
  await prompt.press("Enter")
  await expect(panel.getByText("Generating image")).toBeVisible()
  await panel.getByRole("button", { name: "Stop" }).click()
  await expect(panel.getByText("Stopped before it finished")).toBeVisible()

  await panel.getByRole("button", { name: "Generate" }).click()
  await expect(panel.getByRole("img", { name: "A lighthouse in fog" }))
    .toBeVisible()
})

test("schema display opens sections and nested fields", async ({ page }) => {
  const panel = await openDemo(page, "schema-display")
  // A query and a header parameter share a name, and both show.
  await expect(panel.getByText("hold", { exact: true })).toHaveCount(2)
  await panel.getByRole("button", { name: /^Response/ }).click()
  await expect(panel.getByText("Such as B12")).toBeVisible()
  await panel.getByRole("button", { name: /^boat/ }).press("Enter")
  await expect(panel.getByText(/Depth below the waterline/)).toBeVisible()
  await panel.getByRole("button", { name: /^Request body/ }).click()
  await expect(panel.getByText(/Depth below the waterline/)).toBeHidden()
})

test("sandbox run streams into the console", async ({ page }) => {
  const panel = await openDemo(page, "sandbox-run")
  await panel.getByRole("tab", { name: "Code" }).press("ArrowRight")
  const output = panel.getByRole("region", { name: "Console" })
  await expect(output).toContainText("High tide at 10:00")
  await panel.getByRole("tab", { name: "Code" }).click()
  await panel.getByRole("button", { name: "Run again" }).click()
  await expect(panel.getByRole("tab", { name: "Console" }))
    .toHaveAttribute("aria-selected", "true")
  await expect(panel.getByRole("button", { name: "tides.py Running" }))
    .toBeVisible()
  await expect(output).not.toContainText("High tide")
  await expect(output).toContainText("High tide at 10:00")
  await panel.getByRole("button", { name: "tides.py Completed" }).click()
  await expect(output).toBeHidden()
})

test("a preview's page is found by path, however it's written", () => {
  const pages = {
    "/": "home",
    "/café": "menu",
    "/my page": "mine",
    "/search": "search",
    "/search?q=a": "found"
  }

  expect(pageAt(pages, "/caf%C3%A9#prices")).toBe("menu")
  expect(pageAt(pages, "/café")).toBe("menu")
  expect(pageAt(pages, "/my%20page")).toBe("mine")
  expect(pageAt(pages, "/search?q=a")).toBe("found")
  expect(pageAt(pages, "/search?q=b")).toBe("search")
  expect(pageAt(pages, "//café")).toBeUndefined()
  expect(pageAt(pages, "/constructor")).toBeUndefined()
})

test("web preview browses, refuses other sites and logs", async ({ page }) => {
  const panel = await openDemo(page, "web-preview")
  const frame = panel.frameLocator("iframe")
  const address = panel.getByRole("textbox", { name: "Address" })
  await expect(panel.locator("iframe")).toHaveAttribute(
    "sandbox",
    "allow-scripts"
  )
  await expect(panel.getByRole("button", { name: "Back" })).toBeDisabled()

  // The page inside can't read the address of the page around it.
  await expect(frame.getByRole("heading").first()).toBeVisible()
  expect(
    await frame.locator("body").evaluate((el) =>
      el.baseURI + el.ownerDocument.referrer
    )
  ).not.toContain("http")

  await panel.getByRole("button", { name: /^Console/ }).click()
  const log = panel.getByRole("log")
  await expect(log).toContainText("Loaded the tide table")
  await expect(log).toContainText("Warning: No reading from the outer buoy")
  await frame.getByRole("button", { name: "Check my boat" }).click()
  await expect(log).toContainText("until 12:20")

  // Another window's message doesn't count.
  await page.evaluate(() =>
    window.postMessage({ type: "console", level: "error", text: "forged" }, "*")
  )

  await frame.getByRole("link", { name: "Berths" }).click()
  await expect(address).toHaveValue("http://localhost:3000/berths")
  await expect(log).not.toContainText("forged")
  await expect(log).not.toContainText("Loaded the tide table")
  await panel.getByRole("button", { name: "Back" }).click()
  await expect(frame.getByRole("heading", { name: "High tide at 10:12" }))
    .toBeVisible()
  await panel.getByRole("button", { name: "Forward" }).click()
  await expect(frame.getByRole("heading", { name: "Three berths free" }))
    .toBeVisible()

  await address.fill("https://example.com/")
  await address.press("Enter")
  await expect(panel.getByRole("status")).toContainText("Only pages of")
  await expect(frame.getByRole("heading", { name: "Three berths free" }))
    .toBeVisible()
  await address.press("Escape")
  await expect(address).toHaveValue("http://localhost:3000/berths")
  await address.fill("/prices")
  await address.press("Enter")
  await expect(frame.getByRole("heading", { name: "Not found" })).toBeVisible()
  await expect(panel.getByRole("button", { name: "Forward" })).toBeDisabled()

  // No link takes the frame away from the pages it was given.
  const main = frame.locator("main")

  const add = (html: string) =>
    main.evaluate(
      (node, markup) => node.insertAdjacentHTML("beforeend", markup),
      html
    )

  await panel.getByRole("button", { name: "Back" }).click()
  await panel.getByRole("button", { name: "Back" }).click()
  await expect(address).toHaveValue("http://localhost:3000/")
  await add(
    `<a href="#low">Jump</a><div style="height:2000px"></div><h2 id="low">Low water</h2>`
  )
  await frame.getByRole("link", { name: "Jump" }).click()
  await expect(frame.getByRole("heading", { name: "Low water" }))
    .toBeInViewport()
  await expect(address).toHaveValue("http://localhost:3000/")

  await add(`<a href="https://example.invalid/away">Elsewhere</a>`)
  await frame.getByRole("link", { name: "Elsewhere" }).click()
  await expect(log).toContainText("https://example.invalid/away didn't open")
  await expect(frame.getByRole("heading", { name: "Low water" })).toBeVisible()

  // A page's script can post anything.
  const post = (report: Record<string, string>) =>
    main.evaluate((_, message) => parent.postMessage(message, "*"), report)

  await post({ type: "link", path: "//other.invalid/x" })
  await expect(log).toContainText("//other.invalid/x didn't open")
  await post({ type: "link", path: "blob:http://localhost:3000/x" })
  await expect(log).toContainText("blob:http://localhost:3000/x didn't open")
  await post({ type: "console", level: "log", text: "x".repeat(5000) })
  await expect(log.getByText("xxxx")).toHaveText("x".repeat(2000))
  await expect(address).toHaveValue("http://localhost:3000/")

  await add(`<a href="berths?day=2">Day two</a>`)
  await frame.getByRole("link", { name: "Day two" }).click()
  await expect(address).toHaveValue("http://localhost:3000/berths?day=2")
  await expect(frame.getByRole("heading", { name: "Three berths free" }))
    .toBeVisible()

  // The history keeps the last 200 addresses.
  const steps = await panel.getByRole("region", { name: "Web preview" })
    .evaluate(async (node) => {
      const field = node.querySelector("input")

      for (let index = 0; index < 205; index += 1) {
        if (field !== null) {
          field.value = `/page-${index}`
          field.dispatchEvent(new Event("input", { bubbles: true }))
          field.form?.requestSubmit()
        }

        await new Promise(requestAnimationFrame)
      }

      const back = () =>
        node.querySelector<HTMLButtonElement>(
          "[aria-label=\"Back\"]:enabled"
        )

      let count = 0

      for (let button = back(); button !== null && count < 300; count += 1) {
        button.click()
        await new Promise(requestAnimationFrame)
        button = back()
      }

      return count
    })

  expect(steps).toBe(199)
})

test("code block wraps, downloads and copies", async ({ context, page }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  const panel = await openDemo(page, "code-block")
  const code = panel.getByRole("region", { name: "src/nextHighTide.ts" })

  const overflow = () =>
    code.evaluate((node) => node.scrollWidth - node.clientWidth)

  expect(await overflow()).toBeGreaterThan(0)
  await panel.getByRole("button", { name: "Wrap lines" }).click()
  await expect.poll(overflow).toBe(0)
  const download = page.waitForEvent("download")
  await panel.getByRole("button", { name: "Download" }).click()
  expect((await download).suggestedFilename()).toBe("nextHighTide.ts")
  await panel.getByRole("button", { name: "Copy" }).click()
  await expect(panel.getByRole("status")).toHaveText("Copied.")
})

test("code editor indents, undoes, refuses a long text and lets Tab out", async ({ page }) => {
  const panel = await openDemo(page, "code-editor")
  const editor = panel.getByRole("textbox", { name: "crossing.ts" })

  const select = (start: number, end: number) =>
    editor.evaluate(
      (node, range) => {
        if (node instanceof HTMLTextAreaElement) {
          node.setSelectionRange(range.start, range.end)
        }
      },
      { start, end }
    )

  await editor.fill("one {\ntwo")
  await select(1, 8)
  await editor.press("Tab")
  await expect(editor).toHaveValue("  one {\n  two")
  await editor.press("ControlOrMeta+z")
  await expect(editor).toHaveValue("one {\ntwo")
  await select(1, 8)
  await editor.press("Tab")
  await editor.press("Shift+Tab")
  await expect(editor).toHaveValue("one {\ntwo")

  // A selection within one line indents it, and replaces nothing.
  await select(0, 3)
  await editor.press("Tab")
  await expect(editor).toHaveValue("  one {\ntwo")

  // Shift+Tab leaves the selection ending on the line it ended on.
  await editor.fill("  a\n  b")
  await select(0, 5)
  await editor.press("Shift+Tab")
  await expect(editor).toHaveValue("a\nb")
  await expect(editor).toHaveJSProperty("selectionEnd", 2)

  // A private field isn't a comment.
  await editor.fill("this.#items = []\n# note")
  await expect(panel.locator("pre span.italic")).toHaveText(["# note"])
  await editor.fill("one {\ntwo")

  // One level deeper after an opening bracket.
  await select(5, 5)
  await editor.press("Enter")
  await page.keyboard.type("x")
  await expect(editor).toHaveValue("one {\n  x\ntwo")

  await editor.fill(Array.from({ length: 20 }, () => "line").join("\n"))
  await expect(panel.getByRole("status")).toHaveText("20 of 20 lines.")
  await editor.press("Enter")
  await expect(panel.getByRole("status")).toContainText("was left out")
  await expect(editor).toHaveValue(
    Array.from({ length: 20 }, () => "line").join("\n")
  )

  await editor.press("Escape")
  await editor.press("Tab")
  await expect(panel.getByRole("button", { name: "Reset" })).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(editor).toHaveValue(/canCross/)
})

const reload = () => {
  location.reload()
}

test("a page that reloads or moves logs each line once", async ({ page }) => {
  const web = await openDemo(page, "web-preview")
  await web.getByRole("button", { name: /^Console/ }).click()
  const lines = web.getByRole("log").getByText("Loaded the tide table")
  await expect(lines).toHaveCount(1)
  await web.locator("iframe").evaluate((frame) => {
    frame.dataset["seen"] = "0"
    frame.addEventListener("load", () => {
      frame.dataset["seen"] = String(Number(frame.dataset["seen"]) + 1)
    })
  })
  await web.frameLocator("iframe").locator("body").evaluate(reload)
  await expect(web.locator("iframe")).toHaveAttribute("data-seen", "1")
  await expect(lines).toHaveCount(1)

  // Put back where it was, as a browser without `moveBefore` moves it.
  await web.locator("iframe").evaluate((frame) =>
    frame.parentNode?.insertBefore(frame, frame.nextSibling)
  )
  await expect(web.locator("iframe")).toHaveAttribute("data-seen", "2")
  await expect(lines).toHaveCount(1)

  const sandbox = await openDemo(page, "sandbox")
  await sandbox.getByRole("tab", { name: "script.js" }).click()
  await sandbox.getByRole("textbox", { name: "script.js" })
    .fill(`console.log("ran")`)
  await sandbox.getByRole("tab", { name: "Preview" }).click()
  const frame = sandbox.locator("iframe")
  await expect(sandbox.getByRole("tab", { name: "Console 1", exact: true }))
    .toBeVisible()
  await frame.evaluate((node) =>
    node.addEventListener("load", () => {
      node.dataset["seen"] = "1"
    })
  )
  await sandbox.frameLocator("iframe").locator("body").evaluate(reload)
  await expect(frame).toHaveAttribute("data-seen", "1")
  await sandbox.getByRole("tab", { name: /^Console/ }).click()
  await expect(sandbox.getByRole("log").getByText("ran")).toHaveCount(1)
})

test("sandbox runs the edited files", async ({ page }) => {
  const panel = await openDemo(page, "sandbox")
  const frame = panel.frameLocator("iframe")
  await panel.getByRole("tab", { name: "Preview" }).click()
  await frame.getByRole("button", { name: "Sound the horn" }).click()
  await expect(frame.getByText("Sounded 1 times")).toBeVisible()

  await panel.getByRole("tab", { name: "Code" }).click()
  await panel.getByRole("tab", { name: "script.js" }).click()
  await panel.getByRole("textbox", { name: "script.js" }).fill(
    `console.log("edited", "</script>")\ndispatchEvent(new ErrorEvent("error", { message: "No boats" }))`
  )
  await panel.getByRole("tab", { name: /^Console/ }).click()
  const log = panel.getByRole("log")
  await expect(log).toContainText("edited </script>")
  await expect(log).toContainText("Error: No boats")
  await expect(log).not.toContainText("Horn")

  // Either quote and "./" name a file, and a script keeps how it loads.
  await panel.getByRole("tab", { name: "Code" }).click()
  const index = panel.getByRole("textbox", { name: "index.html" })

  for (const how of ["defer", `type="module"`]) {
    await panel.getByRole("tab", { name: "Code" }).click()
    const first = how === "defer" ? "" : "export const late = true\n"
    await panel.getByRole("tab", { name: "script.js" }).click()
    await panel.getByRole("textbox", { name: "script.js" }).fill(
      `${first}document.querySelector("#out").textContent = "Ran late"`
    )
    await panel.getByRole("tab", { name: "index.html" }).click()
    await index.fill(
      `<link rel='stylesheet' href='./styles.css'><script src='./script.js' ${how}></script><p id="out">Waiting</p>`
    )
    await panel.getByRole("tab", { name: "Preview" }).click()
    await expect(frame.getByText("Ran late")).toBeVisible()
    await expect(frame.locator("body"))
      .toHaveCSS("text-align", "center")
  }
})
