// The Shop page in Chromium: products and a cart from an API, a Command per
// product card, and ui-sdk's Drawer showing the cart.
import { expect, test } from "./fixtures.ts"

test("adds to the server's cart and shows it in the drawer", async ({ page }) => {
  await page.goto("/shop.html")
  await expect(page.getByText("Putting the kettle on…")).toBeVisible()
  await expect(page.getByRole("article")).toHaveCount(3)

  const add = page.getByRole("button", { name: "Add Morning Sencha to cart" })

  await add.click()
  await expect(add).toBeDisabled()

  const cart = page.getByRole("dialog", { name: "Your cart" })

  await expect(cart.getByText("Total £9.50")).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(cart).toBeHidden()

  const trigger = page.getByRole("button", { name: "Cart (1)" })

  await trigger.click()
  await cart.getByRole("button", { name: "Close" }).click()
  await expect(cart).toBeHidden()
  await expect(trigger).toBeFocused()

  // The server holds the cart, so a reload keeps it.
  await page.reload()
  await expect(trigger).toBeVisible()
})

test("says when a tea is sold out, or the shop can't be reached", async ({ errorCollector, page }) => {
  errorCollector.expect({
    pattern: /Failed to load resource/u,
    reason: "the browser logs the 409 and the aborted request"
  })

  await page.goto("/shop.html")
  await page.getByRole("button", { name: "Add Lantern Oolong to cart" }).click()
  await expect(page.getByRole("alert")).toHaveText("Sold out")

  await page.route("**/api/cart", (route) => route.abort())
  await page.getByRole("button", { name: "Add Harbour Assam to cart" }).click()
  await expect(page.getByText("Couldn't add it. Try again.")).toBeVisible()
})

test("shows the closed message when products don't match the schema", async ({ page }) => {
  await page.route(
    "**/api/products",
    (route) => route.fulfill({ json: [{ id: 1 }] })
  )

  await page.goto("/shop.html")
  await expect(page.getByRole("alert")).toHaveText("Sorry, we're closed.")
})
