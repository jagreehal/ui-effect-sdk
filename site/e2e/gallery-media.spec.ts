// The gallery's sound, picture and microphone demos, driven by their real
// controls. What each `update` did shows in the demo's own words.
import type { Page } from "@playwright/test"
import { createHash } from "node:crypto"
import { expect, openDemo, test } from "./fixtures.ts"

const center = async (locator: ReturnType<Page["locator"]>) => {
  await locator.scrollIntoViewIfNeeded()
  const box = await locator.boundingBox()

  if (box === null) {
    throw new Error("It isn't on screen.")
  }

  return { x: box.x + box.width / 2, y: box.y + box.height / 2, box }
}

test("audio-player plays, seeks, skips and mutes the element", async ({ browserName, page }) => {
  test.skip(
    process.platform === "linux" && browserName === "firefox",
    "Firefox plays nothing without a sound card"
  )

  const panel = await openDemo(page, "audio-player")
  const audio = panel.locator("audio")
  const seek = panel.getByRole("slider", { name: "Seek" })
  const now = () => audio.evaluate((el: HTMLAudioElement) => el.currentTime)

  await expect(panel.getByText("0:16")).toBeVisible()
  await panel.getByRole("button", { name: "Play" }).click()
  await expect(panel.getByRole("button", { name: "Pause" })).toBeVisible()
  await expect.poll(now).toBeGreaterThan(0.3)
  await panel.getByRole("button", { name: "Pause" }).click()
  await expect(panel.getByRole("button", { name: "Play" })).toBeVisible()

  await seek.focus()
  await page.keyboard.press("Home")
  await expect.poll(now).toBe(0)
  await page.keyboard.press("l")
  await expect.poll(now).toBe(10)
  await expect(panel.getByText("0:10")).toBeVisible()
  await panel.getByRole("button", { name: /back|rewind/i }).click()
  await expect.poll(now).toBe(0)

  await page.keyboard.press("m")
  await expect(panel.getByRole("button", { name: "Unmute" })).toBeVisible()
  expect(await audio.evaluate((el: HTMLAudioElement) => el.muted)).toBe(true)

  // The Model follows the element, not only its own buttons.
  await audio.evaluate((el: HTMLAudioElement) => {
    el.currentTime = 5
  })
  await expect(panel.getByText("0:05")).toBeVisible()

  await expect(panel.getByRole("button", { name: "Back 10 seconds" }))
    .toHaveAttribute("title", "Back 10 seconds (J)")

  // A live stream is a blob: with no end. Its length stays unknown.
  await audio.evaluate((el: HTMLAudioElement) => {
    Object.defineProperty(el, "duration", { value: Number.POSITIVE_INFINITY })
    el.dispatchEvent(new Event("durationchange"))
  })
  await expect(panel.getByText("--:--")).toBeVisible()
  expect(await now()).toBe(5)
})

test("video-player plays its recording, with captions people can turn off", async ({ browserName, page }) => {
  test.skip(
    process.platform === "linux" && browserName === "webkit",
    "WebKit on Linux records no video"
  )

  const panel = await openDemo(page, "video-player")
  const video = panel.locator("video")

  await expect(panel.getByText(/^0:0[56]$/)).toBeVisible({ timeout: 20_000 })
  await panel.getByRole("button", { name: "Play" }).click()
  await expect
    .poll(() => video.evaluate((el: HTMLVideoElement) => el.currentTime))
    .toBeGreaterThan(0.3)

  const captions = panel.getByRole("button", { name: "Captions" })
  const before = await captions.getAttribute("aria-pressed")
  await captions.click()
  await expect(captions).not.toHaveAttribute("aria-pressed", before ?? "")

  await panel.getByRole("button", { name: "Mute" }).click()
  await expect(panel.getByRole("button", { name: "Unmute" })).toBeVisible()
  expect(await video.evaluate((el: HTMLVideoElement) => el.muted)).toBe(true)
})

test("transcription moves the sound to the words pressed", async ({ browserName, page }) => {
  test.skip(
    process.platform === "linux" && browserName === "firefox",
    "Firefox plays nothing without a sound card"
  )

  const panel = await openDemo(page, "transcription")

  const words = panel.getByRole("group", { name: "Transcript" })
    .getByRole("button")

  const now = () =>
    panel.locator("audio").evaluate((el: HTMLAudioElement) => el.currentTime)

  await expect
    .poll(() =>
      panel.locator("audio").evaluate((el: HTMLAudioElement) => el.duration)
    )
    .toBeGreaterThan(13)
  await words.nth(3).click()
  await expect.poll(now).toBeGreaterThan(0)
  const third = await now()

  await page.keyboard.press("ArrowRight")
  await expect(words.nth(4)).toBeFocused()
  await page.keyboard.press("Enter")
  await expect.poll(now).toBeGreaterThan(third)
})

test("mic-selector lists the microphones and says which was picked", async ({ browserName, page }) => {
  test.skip(
    browserName !== "chromium",
    "Only Chromium has a pretend microphone"
  )

  const panel = await openDemo(page, "mic-selector")

  await panel.getByRole("button", { name: "Select a microphone" }).click()
  await page.getByRole("combobox").fill("fake audio input 1")
  await page.keyboard.press("Enter")
  await expect(panel.getByText(/Recordings will use Fake Audio Input 1/i))
    .toBeVisible()
})

test("mic-selector asks only on a press, and explains a refusal", async ({ page }) => {
  await page.addInitScript(() => {
    let asked = 0

    Object.defineProperty(navigator, "mediaDevices", {
      value: Object.assign(new EventTarget(), {
        enumerateDevices: () =>
          Promise.resolve([{ kind: "audioinput", deviceId: "", label: "" }]),
        getUserMedia: () => {
          asked += 1
          document.documentElement.dataset.asked = String(asked)

          return Promise.reject(new DOMException("No", "NotAllowedError"))
        }
      })
    })
  })
  const panel = await openDemo(page, "mic-selector")

  await panel.getByRole("button", { name: "Select a microphone" }).click()
  const allow = page.getByRole("button", { name: "Allow microphone" })
  await expect(allow).toBeVisible()
  await expect(page.locator("html")).not.toHaveAttribute("data-asked")
  await allow.click()
  await expect(page.getByText("This page isn't allowed to use the microphone"))
    .toBeVisible()
  await page.getByRole("button", { name: "Try again" }).click()
  await expect(page.locator("html")).toHaveAttribute("data-asked", "2")
})

test("mic-selector offers to ask once a missing one is plugged in", async ({ page }) => {
  await page.addInitScript(() => {
    const devices: Array<object> = []

    const media = Object.assign(new EventTarget(), {
      enumerateDevices: () => Promise.resolve([...devices]),
      getUserMedia: () =>
        Promise.reject(new DOMException("None", "NotFoundError"))
    })

    Object.defineProperty(navigator, "mediaDevices", { value: media })
    Object.assign(globalThis, {
      plugIn: () => {
        devices.push({ kind: "audioinput", deviceId: "", label: "" })
        media.dispatchEvent(new Event("devicechange"))
      }
    })
  })
  const panel = await openDemo(page, "mic-selector")

  await panel.getByRole("button", { name: "Select a microphone" }).click()
  await page.getByRole("button", { name: "Allow microphone" }).click()
  await expect(page.getByText("No microphone was found.")).toBeVisible()
  await page.evaluate("plugIn()")
  await expect(page.getByRole("button", { name: "Allow microphone" }))
    .toBeVisible()
})

test("mic-selector goes on waiting when one is plugged in while the browser asks", async ({ page }) => {
  await page.addInitScript(() => {
    let allowed = false

    const fake = Object.assign(new EventTarget(), {
      enumerateDevices: () =>
        Promise.resolve([{
          deviceId: allowed ? "desk" : "",
          kind: "audioinput",
          label: allowed ? "Desk microphone" : ""
        }]),
      getUserMedia: () =>
        new Promise((resolve) => {
          addEventListener("allow", () => {
            allowed = true
            resolve(new MediaStream())
          })
        })
    })

    Object.defineProperty(navigator, "mediaDevices", { value: fake })
  })
  const panel = await openDemo(page, "mic-selector")

  await panel.getByRole("button", { name: "Select a microphone" }).click()
  await page.getByRole("button", { name: "Allow microphone" }).click()

  const waiting = page.getByRole("button", { name: "Waiting for your browser" })
  await expect(waiting).toBeVisible()
  await page.evaluate(async () => {
    navigator.mediaDevices.dispatchEvent(new Event("devicechange"))
    await new Promise((resolve) => {
      setTimeout(resolve, 200)
    })
  })
  await expect(waiting).toBeVisible()
  await page.evaluate(() => dispatchEvent(new Event("allow")))
  await expect(page.getByRole("option", { name: "Desk microphone" }))
    .toBeVisible()
})

test("mic-selector says when the browser can't list microphones", async ({ page }) => {
  await page.addInitScript(() =>
    Reflect.deleteProperty(Navigator.prototype, "mediaDevices")
  )
  const panel = await openDemo(page, "mic-selector")

  await panel.getByRole("button", { name: "Select a microphone" }).click()
  await expect(page.getByText("This browser can't list microphones."))
    .toBeVisible()
})

test("voice-selector picks a voice and gives focus back", async ({ page }) => {
  const panel = await openDemo(page, "voice-selector")
  const trigger = panel.getByRole("button").first()

  await trigger.click()
  await page.getByRole("dialog").getByRole("combobox").fill("bramble")
  await page.keyboard.press("Enter")
  await expect(panel.getByText("Bramble will read your replies."))
    .toBeVisible()
  await expect(page.getByRole("dialog")).toBeHidden()
  await expect(trigger).toBeFocused()
})

test("voice-selector plays a sample without picking the voice", async ({ page }) => {
  // A voice that never finishes, so the test decides when it stops.
  await page.addInitScript(() => {
    SpeechSynthesis.prototype.speak = () => {}
  })
  const panel = await openDemo(page, "voice-selector")

  await panel.getByRole("button").first().click()
  await page.getByRole("button", { name: "Play Bramble's sample" }).click()
  await page.getByRole("button", { name: "Stop Bramble's sample" }).click()
  await expect(page.getByRole("button", { name: "Play Bramble's sample" }))
    .toBeVisible()
  await expect(page.getByRole("dialog")).toBeVisible()
  await expect(panel.getByText("Replies are read in the default voice."))
    .toBeAttached()
})

// Stands in for the browser's recognizer: the test says what was heard.
const hears = (page: Page, phrases: ReadonlyArray<string>, error = "") =>
  page.addInitScript(
    ([phrases, error]) => {
      class Recognizer extends EventTarget {
        start() {
          setTimeout(() => {
            if (error !== "") {
              this.dispatchEvent(Object.assign(new Event("error"), { error }))
              this.stop()

              return
            }

            for (const transcript of phrases) {
              const results = [
                Object.assign([{ transcript }], { isFinal: true })
              ]

              this.dispatchEvent(
                Object.assign(new Event("result"), { resultIndex: 0, results })
              )
            }
          }, 50)
        }

        stop() {
          this.dispatchEvent(new Event("end"))
        }

        abort() {
          this.stop()
        }
      }

      Object.assign(globalThis, {
        SpeechRecognition: Recognizer,
        webkitSpeechRecognition: Recognizer
      })
    },
    [phrases, error] as const
  )

test("speech-input types what it hears, up to the limit", async ({ page }) => {
  const long = "a very long story ".repeat(7).trim()
  await hears(page, ["see you at noon", long])
  const panel = await openDemo(page, "speech-input")

  await panel.getByRole("button", { name: "Start voice input" }).click()
  await expect(panel.getByRole("textbox")).toHaveValue("see you at noon")
  await expect(
    panel.getByText(`"${long}" wasn't added. A message takes 120 characters.`)
  ).toBeVisible()
  await panel.getByRole("button", { name: "Stop voice input" }).click()
  await expect(panel.getByRole("button", { name: "Start voice input" }))
    .toBeVisible()
})

test("speech-input explains a refusal", async ({ page }) => {
  await hears(page, [], "not-allowed")
  const panel = await openDemo(page, "speech-input")

  await panel.getByRole("button", { name: "Start voice input" }).click()
  await expect(panel.getByText("This page isn't allowed to use the microphone"))
    .toBeVisible()
  await expect(panel.getByRole("button", { name: "Start voice input" }))
    .toBeEnabled()
})

test("speech-input says when the browser has no speech recognition", async ({ page }) => {
  await page.addInitScript(() =>
    Object.assign(globalThis, {
      SpeechRecognition: undefined,
      webkitSpeechRecognition: undefined
    })
  )
  const panel = await openDemo(page, "speech-input")

  await expect(panel.getByText("This browser can't turn speech into text"))
    .toBeVisible()
  await expect(panel.getByRole("button", { name: /isn't available/ }))
    .toBeDisabled()
})

test("persona shows the state chosen", async ({ page }) => {
  const panel = await openDemo(page, "persona")
  const states = panel.getByRole("group", { name: "State" }).getByRole("button")
  const said = new Set<string>()

  for (const state of await states.all()) {
    await state.click()
    await expect(state).toHaveAttribute("aria-pressed", "true")
    said.add(await panel.locator("output").innerText())
  }

  expect(said.size).toBe(5)
})

test("canvas drags steps, and refuses to delete the first", async ({ page }) => {
  const panel = await openDemo(page, "canvas")
  const search = panel.getByRole("group", { name: "Search" })
  const from = await center(search)

  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(from.x + 30, from.y + 40, { steps: 4 })
  await page.mouse.up()
  const to = await center(search)
  expect(to.x - from.x).toBeCloseTo(30, 0)
  expect(to.y - from.y).toBeCloseTo(40, 0)

  await search.focus()
  await page.keyboard.press("ArrowDown")
  expect((await center(search)).y).toBeGreaterThan(to.y)
  await page.keyboard.press("Delete")
  await expect(panel.getByText("Deleted Search and its links.")).toBeVisible()
  await expect(search).toHaveCount(0)

  await panel.getByRole("group", { name: "Question" }).focus()
  await page.keyboard.press("Delete")
  await expect(
    panel.getByText("The workflow starts at Question, so it stays.")
  ).toBeVisible()
})

test("canvas links steps by mouse and by keyboard, but never in a loop", async ({ page }) => {
  const panel = await openDemo(page, "canvas")

  const port = (name: string) =>
    panel.getByRole("button", { name, exact: true })

  const from = await center(port("Ask a person: output"))
  const to = await center(port("Reply: input"))
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(to.x, to.y, { steps: 5 })
  await page.mouse.up()
  await expect(panel.getByText("Ask a person now leads to Reply."))
    .toBeVisible()

  await port("Draft: output").focus()
  await page.keyboard.press("Enter")
  await port("Search: input").focus()
  await page.keyboard.press("Enter")
  await expect(panel.getByText(/would go round for ever/)).toBeVisible()

  await port("Search: output").focus()
  await page.keyboard.press("Enter")
  await port("Draft: input").focus()
  await page.keyboard.press("Enter")
  await expect(panel.getByText("Search already leads to Draft."))
    .toBeVisible()
})

test("canvas pans, zooms and locks, and stops at seven steps", async ({ page }) => {
  const panel = await openDemo(page, "canvas")
  const question = panel.getByRole("group", { name: "Question" })
  const width = async () => (await center(question)).box.width
  const start = await width()

  await panel.getByRole("button", { name: "Zoom in" }).click()
  await expect.poll(width).toBeGreaterThan(start)
  await panel.getByRole("button", { name: "Zoom out" }).click()
  await panel.getByRole("button", { name: "Zoom out" }).click()
  await expect.poll(width).toBeLessThan(start)
  await panel.getByRole("button", { name: "Fit view" }).click()
  await expect.poll(width).toBeCloseTo(start, 0)

  const add = panel.getByRole("button", { name: "Add step" })
  await add.click()
  await add.click()
  await add.click()
  await expect(panel.getByText("A workflow takes 7 steps at most."))
    .toBeVisible()

  await panel.getByRole("button", { name: "Lock the nodes" }).click()
  const before = await center(question)
  await question.focus()
  await page.keyboard.press("ArrowRight")
  await page.keyboard.press("Delete")
  await expect(panel.getByText("A workflow takes 7 steps at most."))
    .toBeVisible()
  expect((await center(question)).x).toBe(before.x)
})

test("canvas ends a drag when the nodes are locked", async ({ page }) => {
  const panel = await openDemo(page, "canvas")
  const search = panel.getByRole("group", { name: "Search" })
  const from = await center(search)

  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(from.x + 30, from.y, { steps: 4 })
  await expect.poll(async () => (await center(search)).x - from.x)
    .toBeCloseTo(30, 0)

  await panel.getByRole("button", { name: "Lock the nodes" }).press("Enter")
  await expect(panel.getByRole("button", { name: "Unlock the nodes" }))
    .toBeVisible()
  await page.mouse.move(from.x + 80, from.y, { steps: 4 })
  await page.mouse.up()
  expect((await center(search)).x - from.x).toBeCloseTo(30, 0)
})

test("canvas deletes, cuts and links by clicks", async ({ page }) => {
  const panel = await openDemo(page, "canvas")

  const button = (name: string) =>
    panel.getByRole("button", { name, exact: true })

  await button("Ask a person: output").click()
  await button("Reply: input").click()
  await expect(panel.getByText("Ask a person now leads to Reply."))
    .toBeVisible()
  await button("Remove the link from Ask a person to Reply").click()
  await expect(panel.getByText("Ask a person no longer leads to Reply."))
    .toBeVisible()

  await panel.getByRole("group", { name: "Search" }).click()
  await button("Delete Search").click()
  await expect(panel.getByText("Deleted Search and its links.")).toBeVisible()
})

test("canvas leaves a drag, a pan and a link to the pointer that began it", async ({ browserName, page }) => {
  const panel = await openDemo(page, "canvas")
  test.skip(
    browserName !== "chromium",
    "Playwright drives fingers in Chromium only"
  )

  const touch = await page.context().newCDPSession(page)
  const search = panel.getByRole("group", { name: "Search" })

  const port = (name: string) =>
    center(panel.getByRole("button", { name, exact: true }))

  const fingers = (
    type: "touchStart" | "touchMove" | "touchEnd",
    ...touchPoints: Array<{ id: number; x: number; y: number }>
  ) => touch.send("Input.dispatchTouchEvent", { type, touchPoints })

  // Each move reaches the board on a frame of its own.
  const frame = () =>
    page.evaluate(() =>
      new Promise((done) => {
        requestAnimationFrame(done)
      })
    )

  await search.scrollIntoViewIfNeeded()
  const from = await center(search)
  const other = await center(panel.getByRole("group", { name: "Draft" }))

  /** A second finger lands and moves while `first` is down, then lifts. */
  const meddle = async (
    first: { id: number; x: number; y: number },
    at: { x: number; y: number }
  ) => {
    const moved = { id: 2, x: at.x - 20, y: at.y + 30 }
    await fingers("touchStart", first, { id: 2, ...at })
    await fingers("touchMove", first, moved)
    await frame()
    // The points an end lists are the ones that lift.
    await fingers("touchEnd", moved)
  }

  const drag = { id: 1, x: from.x, y: from.y }
  await fingers("touchStart", drag)
  await meddle(drag, other)
  await fingers("touchMove", { ...drag, x: from.x + 40 })
  await frame()
  await fingers("touchEnd")
  await expect.poll(async () => (await center(search)).x - from.x)
    .toBeCloseTo(40, 0)
  expect((await center(panel.getByRole("group", { name: "Draft" }))).x)
    .toBe(other.x)

  // The board's top edge holds no card.
  const board = await center(panel.getByRole("application"))
  const pan = { id: 1, x: board.x, y: board.box.y + 12 }
  const before = await center(search)
  await fingers("touchStart", pan)
  await meddle(pan, other)
  await fingers("touchMove", { ...pan, x: pan.x + 30 })
  await frame()
  await fingers("touchEnd")
  await expect.poll(async () => (await center(search)).x - before.x)
    .toBeCloseTo(30, 0)

  const start = await port("Ask a person: output")
  const end = await port("Reply: input")
  const link = { id: 1, x: start.x, y: start.y }
  await fingers("touchStart", link)
  await fingers("touchMove", { ...link, y: link.y + 10 })
  await frame()
  await meddle({ ...link, y: link.y + 10 }, { x: board.x, y: board.box.y + 12 })
  await fingers("touchMove", { id: 1, x: end.x, y: end.y })
  await frame()
  await fingers("touchEnd")
  await expect(panel.getByText("Ask a person now leads to Reply."))
    .toBeVisible()
})

test("canvas fits its steps once a hidden board gets a size", async ({ page }) => {
  const panel = await openDemo(page, "canvas")
  const question = panel.getByRole("group", { name: "Question" })
  const shown = (await center(question)).box

  await page.addInitScript(() =>
    document.addEventListener("DOMContentLoaded", () => {
      const style = document.createElement("style")
      style.id = "hidden-board"
      style.textContent =
        "div:has(> [aria-roledescription='canvas']) { display: none !important }"
      document.head.append(style)
    })
  )
  await page.reload()
  await page.waitForFunction(() => "agent" in globalThis)
  await expect(page.locator("[aria-roledescription='node']").first())
    .toBeAttached()
  await page.evaluate(() =>
    new Promise((done) => {
      requestAnimationFrame(() => requestAnimationFrame(done))
    })
  )
  await page.locator("#hidden-board").evaluate((style) => style.remove())
  await expect.poll(async () => (await center(question)).box.width)
    .toBeCloseTo(shown.width, 0)
})

test("carousel pages by arrow, dot and keyboard", async ({ page }) => {
  const panel = await openDemo(page, "carousel")
  const next = panel.getByRole("button", { name: "Next slide" })

  await expect(panel.getByRole("button", { name: "Previous slide" }))
    .toBeDisabled()
  await next.click()
  await expect(panel.getByText("Cabin 2 of 5")).toBeVisible()
  await panel.getByRole("tab", { name: "Slide 5" }).click()
  await expect(panel.getByText("Cabin 5 of 5")).toBeVisible()
  await expect(next).toBeDisabled()
  await panel.locator("ui-carousel-viewport").focus()
  await page.keyboard.press("ArrowLeft")
  await expect(panel.getByText("Cabin 4 of 5")).toBeVisible()
})

test("comparison follows a press, a drag and the arrow keys", async ({ page }) => {
  const panel = await openDemo(page, "comparison")
  const slider = panel.getByRole("slider")
  const { box, y } = await center(slider)

  await page.mouse.move(box.x + box.width * 0.25, y)
  await page.mouse.down()
  await expect(panel.getByText("25% day, 75% night")).toBeVisible()
  await page.mouse.move(box.x + box.width * 0.75, y, { steps: 4 })
  await page.mouse.up()
  await expect(panel.getByText("75% day, 25% night")).toBeVisible()
  await page.keyboard.press("ArrowRight")
  await expect(panel.getByText("76% day, 24% night")).toBeVisible()
  await page.keyboard.press("Home")
  await expect(panel.getByText("0% day, 100% night")).toBeVisible()
  await panel.getByRole("button", { name: "Day" }).click()
  await expect(slider).toHaveValue("100")
})

test("credit-card turns over, and shortens a name that won't fit", async ({ page }) => {
  const panel = await openDemo(page, "credit-card")
  const card = panel.getByRole("button")
  const name = panel.getByRole("textbox", { name: "Name on card" })

  await card.focus()
  await page.keyboard.press("Enter")
  await expect(card).toHaveAttribute("aria-pressed", "true")
  await expect(card).toHaveAccessibleName(/Security code/)

  // Typing turns it back, to where the name is.
  await name.fill("Maria del Carmen Ortega")
  await expect(card).toHaveAttribute("aria-pressed", "false")
  await expect(card).toHaveAccessibleName(/MARIA D C ORTEGA/)
  await expect(panel.getByText(/room for 21 letters/)).toBeVisible()
})

test("cursor moves people about until it's paused", async ({ page }) => {
  await page.clock.install()
  const panel = await openDemo(page, "cursor")
  const priya = panel.locator("[style*='top']").filter({ hasText: "Priya" })
  const start = await priya.getAttribute("style") ?? ""

  await page.clock.runFor(1600)
  await expect(priya).not.toHaveAttribute("style", start)
  await panel.getByRole("button", { name: "Pause" }).click()
  await expect(panel.getByRole("button", { name: "Play" })).toBeVisible()
  const paused = await priya.getAttribute("style") ?? ""
  await page.clock.runFor(1600)
  await expect(priya).toHaveAttribute("style", paused)
})

test("cursor starts still for people who ask for less motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  const panel = await openDemo(page, "cursor")

  await expect(panel.getByRole("button", { name: "Play" })).toBeVisible()
})

test("image-cropper saves the circle, unless it's too small", async ({ page }) => {
  const panel = await openDemo(page, "image-cropper")
  const save = panel.getByRole("button", { name: "Save" })
  const picture = panel.getByRole("img", { name: "Your picture" })

  await save.click()
  await expect(panel.getByText("Saved your picture.")).toBeVisible()
  await expect
    .poll(() => picture.evaluate((el: HTMLImageElement) => el.naturalWidth))
    .toBe(256)
  const first = await picture.getAttribute("src")

  await panel.getByRole("button", { name: "Turn clockwise" }).click()
  await save.click()
  await expect(picture).not.toHaveAttribute("src", first ?? "")
  const turned = await picture.getAttribute("src")
  await panel.getByRole("button", { name: "Mirror" }).click()
  await save.click()
  await expect(picture).not.toHaveAttribute("src", turned ?? "")

  await panel.getByRole("slider", { name: "Zoom" }).focus()
  await page.keyboard.press("End")
  await save.click()
  await expect(panel.getByText(/A picture needs 160 to stay sharp/))
    .toBeVisible()
})

test("image-zoom opens, closes by press and Escape, and gives focus back", async ({ page }) => {
  const panel = await openDemo(page, "image-zoom")
  const trigger = panel.getByRole("button", { name: /^Enlarge/ })
  const dialog = page.getByRole("dialog", { name: "Map of the red tram line" })

  // A large file is only fetched once it shows.
  await expect(page.locator("ui-dialog-content img, dialog img").first())
    .toHaveAttribute("loading", "lazy")

  await trigger.click()
  await expect(dialog).toBeVisible()
  await page.mouse.click(60, 60)
  await expect(dialog).toBeHidden()

  await trigger.focus()
  await page.keyboard.press("Enter")
  await expect(dialog).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(dialog).toBeHidden()
  await expect(trigger).toBeFocused()
})

/** What the browser's own decoder reads, or `undefined` where it has none. */
const scan = (page: Page) =>
  page.evaluate(async () => {
    // TypeScript doesn't know it yet. This is what the standard says.
    interface Detector {
      new(options: { readonly formats: ReadonlyArray<string> }): {
        readonly detect: (
          canvas: OffscreenCanvas
        ) => Promise<ReadonlyArray<{ readonly rawValue: string }>>
      }
      readonly getSupportedFormats: () => Promise<ReadonlyArray<string>>
    }

    const page: Window & { readonly BarcodeDetector?: Detector } = window
    const Detector = page.BarcodeDetector
    const svg = document.querySelector("svg[aria-label^='Code for']")

    if (
      Detector === undefined || svg === null ||
      !(await Detector.getSupportedFormats()).includes("qr_code")
    ) {
      return undefined
    }

    const copy = new XMLSerializer().serializeToString(svg)
      .replace("<svg", "<svg width=\"600\" height=\"600\" style=\"color:#000\"")

    const image = new Image()
    image.src = `data:image/svg+xml,${encodeURIComponent(copy)}`
    await image.decode()
    const canvas = new OffscreenCanvas(600, 600)
    const context = canvas.getContext("2d")

    if (context === null) {
      return undefined
    }

    context.fillStyle = "#fff"
    context.fillRect(0, 0, 600, 600)
    context.drawImage(image, 0, 0)
    const found = await new Detector({ formats: ["qr_code"] }).detect(canvas)

    return found.map(({ rawValue }) => rawValue).join()
  })

test("qr-code draws a code that scans", async ({ page }) => {
  const panel = await openDemo(page, "qr-code")
  const path = panel.getByRole("img", { name: /^Code for/ }).locator("path")

  // Browsers without a decoder still compare it with the code that macOS's
  // Vision framework read back as this link.
  expect(
    createHash("sha256").update(await path.getAttribute("d") ?? "").digest(
      "hex"
    )
  ).toBe("da82cd1cfdefe127692432e2c06f1a169f1fb20c03d7d9e8833893de9c9d86bb")
  expect([undefined, "https://example.com/tickets/4821"])
    .toContain(await scan(page))

  await panel.getByRole("textbox", { name: "Link" })
    .fill("https://example.com/caf\u00e9?q=1")
  await expect(panel.getByRole("img", { name: /q=1/ })).toBeVisible()
  expect([undefined, "https://example.com/caf\u00e9?q=1"])
    .toContain(await scan(page))
})

test("qr-code keeps level H under a logo, and stops at what a level holds", async ({ page }) => {
  const panel = await openDemo(page, "qr-code")
  const high = panel.getByRole("button", { name: "H", exact: true })
  const low = panel.getByRole("button", { name: "L", exact: true })
  const logo = panel.getByRole("button", { name: "Logo" })

  await logo.click()
  await expect(high).toHaveAttribute("aria-pressed", "true")
  await low.click()
  await expect(
    panel.getByText("With a logo in the middle, the code needs level H.")
  ).toBeVisible()
  await expect(low).toHaveAttribute("aria-pressed", "false")
  await logo.click()
  await low.click()
  await expect(low).toHaveAttribute("aria-pressed", "true")

  const download = page.waitForEvent("download")
  await panel.getByRole("button", { name: "Download PNG" }).click()
  expect((await download).suggestedFilename()).toBe("qr-code.png")

  await panel.getByRole("textbox", { name: "Link" }).fill("a".repeat(272))
  await expect(
    panel.getByText("That's 1 too many. Level L holds 271 bytes.")
  )
    .toBeVisible()
  await expect(panel.getByRole("button", { name: "Download PNG" }))
    .toBeDisabled()
})
