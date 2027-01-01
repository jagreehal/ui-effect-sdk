import { expect, open, routes, styledPreview, test } from "./fixtures.ts"

for (const path of routes) {
  test(`${path} loads without errors`, async ({ page }) => {
    await open(page, path)

    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()

    if (path.startsWith("/docs/gallery/")) {
      // The demo loaded, and nothing in it widens the page.
      const preview = styledPreview(page)

      await expect(preview.locator(":scope > div > *").first()).toBeVisible()
      await expect(preview.getByText(/^(No demo named|Couldn't load)/))
        .toHaveCount(0)
      await page.setViewportSize({ width: 390, height: 844 })
      await expect.poll(() =>
        page.evaluate(() =>
          document.documentElement.scrollWidth - window.innerWidth
        )
      ).toBeLessThanOrEqual(0)
    }
  })
}

// A static host serves 404.html for unknown paths; vite preview doesn't, so
// open the prerendered page itself.
test("the 404 page renders", async ({ page }) => {
  await open(page, "/404")

  await expect(page.getByText("This page could not be found.")).toBeVisible()
})

test("llms.txt lists the docs and llms-full.txt holds them", async ({ request }) => {
  const index = await request.get("/llms.txt")
  const full = await request.get("/llms-full.txt")

  expect(await index.text()).toContain("[Switch](/docs/components/switch)")
  expect(await full.text()).toContain("## Bindings")
})
