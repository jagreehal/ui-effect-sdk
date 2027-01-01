// The gallery's chat components: streamed replies, their Stop, and every rule of `update`.
import type { Locator, Page } from "@playwright/test"
import { allowClipboard, expect, openDemo, test } from "./fixtures.ts"

const show = async (page: Page, name: string) => {
  // Timers run as usual until a test moves them on with `clock.runFor`.
  await page.clock.install()

  return openDemo(page, name)
}

const button = (scope: Locator, name: string) =>
  scope.getByRole("button", { name, exact: true })

/** Text that stopped arriving: the same after another second of ticks. */
const settles = async (page: Page, text: Locator) => {
  const before = await text.textContent()

  await page.clock.runFor(1000)
  expect(await text.textContent()).toBe(before)
}

const file = (name: string, bytes = 2000) => ({
  name,
  mimeType: "text/plain",
  buffer: Buffer.alloc(bytes)
})

test("Bubble: a reaction toggles", async ({ page }) => {
  const demo = await show(page, "bubble")

  await button(demo, "Cheer, 3").click()
  await expect(button(demo, "Cheer, 2")).toHaveAttribute(
    "aria-pressed",
    "false"
  )
})

test("Message: copies, and keeps one rating at a time", async ({ page }) => {
  await allowClipboard(page)

  const demo = await show(page, "message")
  const good = button(demo, "Good answer")
  const bad = button(demo, "Bad answer")

  await good.click()
  await expect(good).toHaveAttribute("aria-pressed", "true")
  await bad.click()
  await expect(bad).toHaveAttribute("aria-pressed", "true")
  await expect(good).toHaveAttribute("aria-pressed", "false")
  await bad.click()
  await expect(bad).toHaveAttribute("aria-pressed", "false")

  await button(demo, "Copy").click()
  await expect(demo.getByText("Copied")).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText()))
    .toContain("Low tide is at 14:20")
  await expect(demo.getByText("Copied")).toHaveCount(0)
})

test("Message Branch: flips, wraps, regenerates, stops and refuses a fifth", async ({ page }) => {
  const demo = await show(page, "message-branch")

  await button(demo, "Next version").click()
  await expect(demo.getByText("2 of 2")).toBeVisible()
  await expect(demo.getByText("Rebuild something you already use"))
    .toBeVisible()
  await button(demo, "Next version").press("Enter")
  await expect(demo.getByText("1 of 2")).toBeVisible()
  await button(demo, "Previous version").press("Space")
  await expect(demo.getByText("2 of 2")).toBeVisible()

  await button(demo, "Regenerate").click()
  await expect(demo.getByText("3 of 3")).toBeVisible()
  await expect(demo.getByText("Ask a friend")).toBeVisible()
  await button(demo, "Stop").click()
  await expect(demo.getByText("Stopped. The version keeps")).toBeVisible()
  await settles(page, demo.getByText("Ask a friend"))

  await button(demo, "Regenerate").click()
  await expect(demo.getByText("Version 4 is ready.")).toBeVisible()
  await button(demo, "Regenerate").click()
  await expect(demo.getByText("so none was added")).toBeVisible()
  await expect(demo.getByText("4 of 4")).toBeVisible()
})

test("Message Scroller: follows at the end, holds still once scrolled up, and jumps back", async ({ page }) => {
  const demo = await show(page, "message-scroller")
  const view = demo.getByRole("region", { name: "Messages" })
  const jump = button(demo, "Jump to latest")

  const gap = () =>
    view.evaluate((el) => el.scrollHeight - el.scrollTop - el.clientHeight)

  await expect(jump).toHaveAttribute("inert")
  await button(demo, "Ask").click()
  await expect(demo.getByText("Throw it out if you see pink")).toBeVisible()
  expect(await gap()).toBeLessThan(30)
  expect(await view.evaluate((el) => el.scrollTop)).toBeGreaterThan(100)

  // The reply may still be growing, so the turn itself notes where it started.
  await view.evaluate((el) =>
    el.addEventListener("wheel", () => {
      el.dataset["from"] = String(el.scrollTop)
    }, { once: true })
  )
  await view.hover()
  await page.mouse.wheel(0, -160)
  await expect(jump).not.toHaveAttribute("inert")

  // WebKit glides there.
  const held = Number(await view.getAttribute("data-from")) - 160

  await expect.poll(() => view.evaluate((el) => el.scrollTop)).toBe(held)

  await expect(demo.getByText("The reply is complete.")).toBeVisible()
  expect(await view.evaluate((el) => el.scrollTop)).toBe(held)

  await jump.click()
  await expect(jump).toHaveAttribute("inert")
  await expect(view).toBeFocused()
  expect(await gap()).toBeLessThan(9)

  // Its own keys scroll it, and a new question brings the reader back.
  await page.keyboard.press("Home")
  await expect.poll(() => view.evaluate((el) => el.scrollTop)).toBe(0)
  await expect(jump).not.toHaveAttribute("inert")
  await button(demo, "Ask").click()
  await expect(jump).toHaveAttribute("inert")
  await expect(demo.getByText("If it floats")).toBeInViewport()
  await button(demo, "Stop").click()
  await settles(page, demo.getByRole("log"))

  await button(demo, "Ask").click()
  await expect(demo.getByText("That was the last question.")).toBeVisible()
  await button(demo, "Start again").click()
  await expect(demo.getByText("Is it dead?")).toHaveCount(0)
})

test("Chat: sends, streams Markdown, stops and starts a new thread", async ({ page }) => {
  const demo = await show(page, "chat")
  const field = demo.getByRole("textbox", { name: "Message" })
  const log = demo.getByRole("log")

  await field.fill("   ")
  await field.press("Enter")
  await expect(demo.getByText("What are you working on?")).toBeVisible()

  await field.fill("one")
  await field.press("Shift+Enter")
  await field.pressSequentially("two")
  await expect(field).toHaveValue("one\ntwo")
  await field.press("Enter")
  await expect(field).toHaveValue("")
  await expect(log.getByText("one")).toBeVisible()
  await expect(button(demo, "Thinking")).toHaveAttribute(
    "aria-expanded",
    "true"
  )

  // Enter over a reply sends nothing and keeps the draft.
  await field.fill("later")
  await field.press("Enter")
  await expect(field).toHaveValue("later")

  await expect(button(demo, "Thought")).toHaveAttribute(
    "aria-expanded",
    "false"
  )
  await expect(log.getByRole("region", { name: "Code" })).toContainText(
    "const totals"
  )
  await button(demo, "Stop").click()
  await expect(log.getByText("You stopped this reply.")).toBeVisible()
  await settles(page, log)

  await button(demo, "Send").click()
  await expect(log.getByText("later")).toBeVisible()
  await expect(log.getByText("toSorted returns a new array")).toBeVisible({
    timeout: 15_000
  })

  await button(demo, "New thread").click()
  await button(demo, "Explain Map to me").click()
  await expect(log.getByText("Explain Map to me")).toBeVisible()
  await expect(log.getByText("later")).toHaveCount(0)
})

test("Prompt Input: attaches within its limits, sends and stops", async ({ page }) => {
  // Playwright's WebKit reports a picker opened by `click`, not by `showPicker`.
  await page.addInitScript(() => {
    HTMLInputElement.prototype.showPicker = function() {
      this.click()
    }
  })

  const demo = await show(page, "prompt-input")
  const field = demo.getByRole("textbox", { name: "Message" })
  const files = demo.getByRole("button", { name: /^Remove / })

  await field.press("Enter")
  await expect(demo.getByText("Write something or attach a file first."))
    .toBeVisible()

  const pick = async (...picked: ReadonlyArray<ReturnType<typeof file>>) => {
    const chooser = page.waitForEvent("filechooser")

    await button(demo, "Attach files").click()
    await (await chooser).setFiles([...picked])
  }

  await pick(file("big.txt", 5_000_001), file("a.txt"))
  await expect(demo.getByText("A file over 5 MB was left out.")).toBeVisible()
  await expect(files).toHaveCount(1)
  await pick(file("b.txt"), file("c.txt"), file("d.txt"))
  await expect(demo.getByText("so the rest were left out.")).toBeVisible()
  await expect(files).toHaveCount(3)
  await button(demo, "Remove b.txt").click()
  await expect(files).toHaveCount(2)
  await expect(field).toBeFocused()

  // A dropped file and a pasted one join the same list. Firefox leaves out the
  // data a paste event is made with, so it is added after.
  for (const kind of ["drop", "paste"]) {
    await field.evaluate((el, kind) => {
      const data = new DataTransfer()

      data.items.add(new File(["x"], `${kind}.png`, { type: "image/png" }))

      for (
        const type of kind === "drop"
          ? ["dragenter", "dragover", "drop"]
          : ["paste"]
      ) {
        el.dispatchEvent(
          type === "paste"
            ? Object.defineProperty(
              new ClipboardEvent(type, { bubbles: true, cancelable: true }),
              "clipboardData",
              { value: data }
            )
            : new DragEvent(type, {
              dataTransfer: data,
              bubbles: true,
              cancelable: true
            })
        )
      }
    }, kind)
    await button(demo, `Remove ${kind}.png`).click()
  }

  await expect(files).toHaveCount(2)

  // Spreadsheet cells carry text and a picture of it: the text pastes.
  const taken = await field.evaluate((el) => {
    const data = new DataTransfer()

    data.setData("text/plain", "Tide 14:20")
    data.items.add(new File(["x"], "image.png", { type: "image/png" }))

    return !el.dispatchEvent(
      Object.defineProperty(
        new ClipboardEvent("paste", { bubbles: true, cancelable: true }),
        "clipboardData",
        { value: data }
      )
    )
  })

  expect(taken).toBe(false)
  await expect(files).toHaveCount(2)

  await button(demo, "Model: Fjord 4").click()
  await page.getByRole("menuitemradio", { name: "Fjord 4 mini" }).click()
  await expect(page.getByRole("menu")).toHaveCount(0)
  await field.fill("Is this clear?")
  await field.press("Enter")
  await expect(
    demo.getByText("Sent to Fjord 4 mini, medium effort, with 2 files.")
  ).toBeVisible()
  await expect(field).toHaveValue("")
  await expect(files).toHaveCount(0)

  await field.press("Enter")
  await expect(demo.getByText("Stop the reply before you send again."))
    .toBeVisible()
  await expect(demo.getByText("I read it")).toBeVisible()
  await button(demo, "Stop").click()
  await expect(demo.getByText(/^Stopped after \d+ words\.$/)).toBeVisible()
  await expect(button(demo, "Send")).toBeFocused()
  await settles(page, demo.getByText("I read it"))
})

test("Suggestion: sends its label and brings follow-ups", async ({ page }) => {
  const demo = await show(page, "suggestion")
  const field = demo.getByRole("textbox", { name: "Message" })

  await field.fill("half a thought")
  await button(demo, "Keep two kids busy").press("Enter")
  await expect(demo.getByRole("log")).toContainText("Keep two kids busy")
  await expect(field).toHaveValue("half a thought")
  await expect(field).toBeFocused()
  await expect(demo.getByRole("group", { name: "Suggestions" })).toHaveCount(0)
  await button(demo, "Stop").click()
  await button(demo, "Make it cheaper").click()
  await expect(demo.getByRole("log")).toContainText("Make it cheaper")
})

test("Attachment: uploads, retries, previews and removes", async ({ page }) => {
  const demo = await show(page, "attachment")
  const group = demo.getByRole("group", { name: "Attachments" })

  await expect(group.getByText("Uploading,")).toBeVisible()
  await expect(group.getByText("2.1 MB")).toBeVisible()

  await button(demo, "Retry tide-table.csv").click()
  await expect(group.getByText("The connection dropped")).toHaveCount(0)
  await expect(group.getByText("18 KB")).toBeVisible({ timeout: 10_000 })

  await button(demo, "Preview harbor.jpg").click()
  await expect(page.getByRole("dialog", { name: "harbor.jpg" })).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(page.getByRole("dialog")).toHaveCount(0)
  await expect(button(demo, "Preview harbor.jpg")).toBeFocused()

  // Remove sits above the trigger, so it opens nothing.
  await button(demo, "Remove harbor.jpg").click()
  await expect(button(demo, "Preview harbor.jpg")).toHaveCount(0)
  await expect(page.getByRole("dialog")).toHaveCount(0)
  await button(demo, "Remove packing-list.md").click()
  await expect(demo.getByText("Removed packing-list.md.")).toBeVisible()
  await expect(group).toBeFocused()
})

test("Checkpoint: restores a turn, and Continue stops at the script's end", async ({ page }) => {
  const demo = await show(page, "checkpoint")
  const next = button(demo, "Continue")

  await next.click()
  await expect(demo.getByText("That's the last turn.")).toBeVisible()
  await button(demo, "Restore to Outline written").click()
  await expect(demo.getByText("2 turns dropped.")).toBeVisible()
  await expect(demo.getByText("Cut it to one page.")).toHaveCount(0)
  await expect(demo.getByRole("button", { name: /^Restore/ })).toHaveCount(0)
  await expect(next).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(button(demo, "Restore to Outline written")).toBeVisible()
})

test("Confirmation: starts on Deny, denies, approves and resets", async ({ page }) => {
  const demo = await show(page, "confirmation")
  const question = demo.getByRole("group", { name: "Run rm -rf exports/2024?" })

  await button(demo, "Free up some disk space").click()
  await expect(button(question, "Deny")).toBeFocused()
  // The whole call is read before approving, however long it is.
  await expect(question.getByText("It deletes 48 files"))
    .toHaveCSS("-webkit-line-clamp", "none")
  await page.keyboard.press("Enter")
  await expect(demo.getByText("I left the folder alone.")).toBeVisible()
  await expect(question).toHaveCount(0)
  await expect(button(demo, "Reset")).toBeFocused()

  await button(demo, "Reset").click()
  await button(demo, "Free up some disk space").click()
  await button(question, "Approve").click()
  await expect(demo.getByText("Running rm -rf")).toBeVisible()
  await expect(demo.getByText("Deleted 48 files.")).toBeVisible()

  // Reset during the run cancels it.
  await button(demo, "Reset").click()
  await button(demo, "Free up some disk space").click()
  await button(question, "Approve").click()
  await button(demo, "Reset").click()
  await page.clock.runFor(1500)
  await expect(demo.getByText("Deleted 48 files.")).toHaveCount(0)
})

test("Model Selector: picks by keyboard, refuses high effort on a small model", async ({ page }) => {
  const demo = await show(page, "model-selector")

  // Picking what is already chosen closes the menu too.
  await button(demo, "Effort: Medium").click()
  await page.getByRole("menuitemradio", { name: "Medium" }).click()
  await expect(page.getByRole("menu")).toHaveCount(0)

  await button(demo, "Effort: Medium").click()
  await page.getByRole("menuitemradio", { name: "High" }).click()
  await expect(button(demo, "Effort: High")).toBeFocused()

  await button(demo, "Model: Fjord 4").press("Enter")
  await expect(
    page.getByRole("menuitemradio", { name: "Fjord 4", exact: true })
  )
    .toHaveAttribute("aria-checked", "true")
  await page.keyboard.press("End")
  await page.keyboard.press("Enter")
  await expect(button(demo, "Model: Juniper Lite")).toBeFocused()
  await expect(button(demo, "Effort: Medium")).toBeVisible()
  await expect(demo.getByText("so it was lowered")).toBeVisible()

  await button(demo, "Effort: Medium").click()
  await page.getByRole("menuitemradio", { name: "High" }).click()
  await expect(demo.getByText("Pick a larger model for high.")).toBeVisible()
  await expect(button(demo, "Effort: Medium")).toBeVisible()
})

test("Open in Chat: links carry the question, and a blank one opens nothing", async ({ context, page }) => {
  await context.route(/claude\.ai/, (route) => route.fulfill({ body: "ok" }))

  const demo = await show(page, "open-in-chat")
  const trigger = button(demo, "Open in chat")
  const field = demo.getByRole("textbox", { name: "Question" })

  await field.fill("Is 5 > 3 & why?")
  await trigger.press("Enter")

  const claude = page.getByRole("menuitem", { name: "Open in Claude" })

  await expect(claude).toHaveAttribute(
    "href",
    "https://claude.ai/new?q=Is+5+%3E+3+%26+why%3F"
  )
  await page.keyboard.press("ArrowDown")
  await expect(claude).toBeFocused()

  const popup = context.waitForEvent("page")

  await page.keyboard.press("Enter")
  expect(new URL((await popup).url()).searchParams.get("q"))
    .toBe("Is 5 > 3 & why?")
  await expect(page.getByRole("menu")).toHaveCount(0)

  await field.fill("  ")
  await expect(trigger).toBeDisabled()
  await expect(demo.getByText("Write a question first")).toBeVisible()
})

test("Context: warns near the limit, refuses what won't fit, and compacts", async ({ page }) => {
  const demo = await show(page, "context")
  const attach = button(demo, "Attach a file")

  await button(demo, "8% context").click()
  await expect(page.getByRole("dialog")).toContainText("10,040 of 128,000")
  await page.keyboard.press("Escape")
  await expect(page.getByRole("dialog")).toHaveCount(0)

  await attach.click()
  await attach.click()
  await attach.click()
  await button(demo, "88% context, nearly full").hover()
  await expect(page.getByRole("dialog")).toContainText("112,040 of 128,000")
  await attach.click()
  await expect(demo.getByText("That file won't fit.")).toBeVisible()
  await button(demo, "Compact").click()
  await expect(button(demo, "4% context")).toBeVisible()
})

test("Reasoning: open while it thinks, folded for the answer, and Stop stops", async ({ page }) => {
  const demo = await show(page, "reasoning")

  await button(demo, "Thought for 3s").press("Enter")
  await expect(demo.getByText("So: too much water.")).toBeVisible()

  await button(demo, "Replay").click()
  await expect(button(demo, "Thinking")).toHaveAttribute(
    "aria-expanded",
    "true"
  )
  await expect(demo.getByRole("button", { name: /^Thought/ }))
    .toHaveAttribute("aria-expanded", "false")
  await expect(demo.getByText("It's getting too much")).toBeVisible()
  await button(demo, "Stop").click()
  await settles(page, demo.getByText("It's getting too much"))

  // Closed by the reader while it thinks, it stays closed.
  await button(demo, "Replay").click()
  await button(demo, "Thinking").click()
  await expect(button(demo, "Thinking")).toHaveAttribute(
    "aria-expanded",
    "false"
  )
})

test("Chain of Thought: runs its steps, folds, and reports a failed one", async ({ page }) => {
  const demo = await show(page, "chain-of-thought")

  await button(demo, "Replay with a failed step").click()
  await expect(button(demo, "Researching")).toHaveAttribute(
    "aria-expanded",
    "true"
  )
  await expect(demo.getByText("Looking up the May weather")).toBeVisible()

  const summary = demo.getByRole("button", { name: /Researched in 3 steps/ })

  await expect(summary).toContainText("1 failed")
  await expect(summary).toHaveAttribute("aria-expanded", "false")
  await expect(demo.getByText("I couldn't check the weather")).toBeVisible()
  await summary.press("Space")
  await button(demo, "Failed to look up the May weather").click()
  await expect(demo.getByText("didn't answer within 10 seconds")).toBeVisible()
})

test("Sources: counts a page once, opens, and waits for the last word", async ({ page }) => {
  const demo = await show(page, "sources")

  await button(demo, "Used 3 sources").press("Enter")
  await expect(demo.getByRole("link")).toHaveCount(3)
  await expect(demo.getByRole("link", { name: "frost-dates.example.net" }))
    .toHaveAttribute("target", "_blank")

  await button(demo, "Replay").click()
  await expect(button(demo, "Used 3 sources")).toHaveCount(0)
  await expect(demo.getByText("Put the")).toBeVisible()
  await button(demo, "Stop").click()
  await settles(page, demo.getByText("Put the"))
  await button(demo, "Replay").click()
  await expect(button(demo, "Used 3 sources")).toBeVisible()
})

test("Inline Citation: hover and focus open the card, Escape closes it", async ({ page }) => {
  const demo = await show(page, "inline-citation")
  const chip = demo.getByRole("link", { name: /^buildings\.example\.com/ })
  const title = page.getByRole("link", { name: /^Swift bricks/ })

  await chip.hover()
  await expect(title).toBeVisible()
  await page.mouse.move(0, 0)
  await expect(title).toHaveCount(0)

  await demo.getByRole("link", { name: /^swifts/ }).first().focus()
  await page.keyboard.press("Tab")
  await expect(chip).toBeFocused()
  await expect(title).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(title).toHaveCount(0)
  await expect(chip).toBeFocused()
})

test("Under reduced motion, running steps and uploads hold still", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })

  const uploads = await show(page, "attachment")

  await expect(uploads.getByText("route-map.pdf"))
    .toHaveCSS("animation-name", "none")

  const steps = await show(page, "chain-of-thought")

  await button(steps, "Replay").click()
  await expect(
    steps.locator("[data-slot=trace-line][data-status=running]").first()
  ).toHaveCSS("animation-name", "none")
})
