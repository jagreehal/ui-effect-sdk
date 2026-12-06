// The registry's styled examples on the component pages, and the registry
// files the shadcn CLI reads.
import type { Page } from "@playwright/test"
import { Schema } from "effect"
import { expect, open, test } from "./fixtures.ts"

const Index = Schema.Struct({
  items: Schema.Array(Schema.Struct({ name: Schema.String }))
})

const Item = Schema.Struct({
  dependencies: Schema.Array(Schema.String),
  files: Schema.Array(Schema.Struct({ content: Schema.String }))
})

const styled = (page: Page) =>
  page.getByRole("tabpanel", { name: "Styled preview", exact: true })

test("Tree: selecting goes through update, which refuses .env", async ({ page }) => {
  await open(page, "/docs/components/tree")

  const preview = styled(page)

  await preview.getByRole("treeitem", { name: "app.ts" }).click()
  await expect(preview.getByText("Selected: src/app.ts")).toBeVisible()
  await preview.getByRole("treeitem", { name: ".env" }).click()
  await expect(preview.getByText("Selected: src/app.ts")).toBeVisible()
  // The item's box holds its children; its label is the row.
  await preview.getByRole("treeitem", { name: "src" }).locator(
    "ui-tree-item-label"
  )
    .first().click()
  await expect(preview.getByRole("treeitem", { name: "main.ts" })).toBeHidden()
})

test("Token Input: a mention lands as a chip, once", async ({ page }) => {
  await open(page, "/docs/components/token-input")

  const preview = styled(page)
  const mention = preview.getByRole("button", { name: "Mention Kofi" })

  await mention.click()
  await expect(
    preview.locator("[data-slot=token-input-host]", { hasText: "Kofi Mensah" })
  ).toBeVisible()
  await expect(mention).toBeDisabled()
})

test("Color Picker: a preset sets the Model's color", async ({ page }) => {
  await open(page, "/docs/components/color-picker")

  const preview = styled(page)
  const input = preview.getByRole("textbox", { name: "Color" })

  await expect(input).toHaveValue("#0ea5e9")
  await preview.getByRole("option").first().click()
  await expect(input).toHaveValue("#ef4444")
})

test("the styled example's Code tab shows the registry file", async ({ page }) => {
  await open(page, "/docs/components/tree")

  await page.getByRole("tab", { name: "Code" }).nth(1).click()
  await expect(page.getByText(/TreeRoot\(h\)/).first()).toBeVisible()
})

test("the registry serves every item with its packages", async ({ request }) => {
  const index = await request.get("/r/registry.json")

  expect(index.ok()).toBe(true)

  const { items } = Schema.decodeUnknownSync(Index)(await index.json())

  expect(items.map((item) => item.name).toSorted()).toEqual([
    "color-picker",
    "color-picker-demo",
    "token-input",
    "token-input-demo",
    "tree",
    "tree-demo"
  ])

  const tree = Schema.decodeUnknownSync(Item)(
    await (await request.get("/r/tree.json")).json()
  )

  expect(tree.dependencies).toContain("@ui-sdk/web@0.1.0-beta.24")
  expect(tree.dependencies.some((name) => name.startsWith("ui-effect-sdk@^")))
    .toBe(true)
  expect(tree.files[0]?.content).toContain("export const TreeRoot")
})
