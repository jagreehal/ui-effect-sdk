import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuItemIndicator,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger
} from "ui-effect-sdk/menu"
import {
  NumberInput,
  NumberInputControl,
  NumberInputGroup,
  NumberInputIncrement,
  NumberInputScrubArea
} from "ui-effect-sdk/number-input"
import {
  Tree,
  TreeGroup,
  TreeItem,
  TreeItemCheckbox,
  TreeItemIndicator,
  TreeItemLabel
} from "ui-effect-sdk/tree"

export const ZOOM = { min: 50, max: 200 } as const

const Selection = Schema.Union([
  Schema.String,
  Schema.Array(Schema.String),
  Schema.Null
])

export const WorkspaceModel = Schema.Struct({
  menuOpen: Schema.Boolean,
  grid: Schema.Boolean,
  wrap: Schema.Boolean,
  sort: Schema.String,
  selected: Selection,
  expanded: Schema.Array(Schema.String),
  checked: Schema.Array(Schema.String),
  zoom: Schema.NullOr(Schema.Number)
})

// Every message says who asked: "mouse", "keyboard", "agent", ...
export const WorkspaceMessage = UiSchema.TaggedEnum({
  OpenedMenu: { open: Schema.Boolean, source: Schema.String },
  ToggledGrid: { grid: Schema.Boolean, source: Schema.String },
  ToggledWrap: { wrap: Schema.Boolean, source: Schema.String },
  ChoseSort: { sort: Schema.String, source: Schema.String },
  Selected: { selected: Selection, source: Schema.String },
  Expanded: { expanded: Schema.Array(Schema.String), source: Schema.String },
  Checked: { checked: Schema.Array(Schema.String), source: Schema.String },
  Zoomed: { zoom: Schema.NullOr(Schema.Number), source: Schema.String }
})

const sorts = ["name", "date", "size"] as const

const file = (h: Html.H<typeof WorkspaceMessage.Type>, value: string) =>
  TreeItem(h).attr("value", value).children(
    TreeItemLabel(h)(
      TreeItemCheckbox(h).attr("aria-label", `Check ${value}`),
      value
    )
  )

const folder = (
  h: Html.H<typeof WorkspaceMessage.Type>,
  value: string,
  files: ReadonlyArray<string>
) =>
  TreeItem(h).attr("value", value).children(
    TreeItemLabel(h)(
      TreeItemIndicator(h)("›"),
      TreeItemCheckbox(h).attr("aria-label", `Check ${value}`),
      value
    ),
    TreeGroup(h)(...files.map((f) => file(h, f)))
  )

export const Workspace = Html.component({
  name: "Workspace",
  model: WorkspaceModel,
  message: WorkspaceMessage
}).make({
  init: () => ({
    menuOpen: false,
    grid: true,
    wrap: false,
    sort: "name",
    selected: null,
    expanded: [],
    checked: [],
    zoom: 100
  }),
  update: {
    OpenedMenu: ($, { open }) => $.evolve({ menuOpen: () => open }),
    ToggledGrid: ($, { grid }) => $.evolve({ grid: () => grid }),
    // Refused: word wrap isn't available.
    ToggledWrap: ($) => $.model,
    // Refused: sorting by size isn't available.
    ChoseSort: (
      $,
      { sort }
    ) => (sort === "size" ? $.model : $.evolve({ sort: () => sort })),
    // Refused: secrets stay unselected.
    Selected: (
      $,
      { selected }
    ) => (selected === "secrets.env"
      ? $.model
      : $.evolve({ selected: () => selected })),
    // Rewritten: one folder open at a time.
    Expanded: ($, { expanded }) =>
      $.evolve({
        expanded: () => expanded.filter((v) => !$.model.expanded.includes(v))
      }),
    // Refused: node_modules can't be checked.
    Checked: (
      $,
      { checked }
    ) => (checked.includes("node_modules")
      ? $.model
      : $.evolve({ checked: () => checked })),
    // Clamped to 50–200.
    Zoomed: ($, { zoom }) =>
      $.evolve({
        zoom: () => (zoom === null
          ? null
          : Math.min(Math.max(zoom, ZOOM.min), ZOOM.max))
      })
  },
  view: (h, model) =>
    h.main.class("payment").children(
      h.h1("Workspace"),
      Menu(h)
        .pipe(
          Menu.open(
            model.menuOpen,
            (open, { source }) => WorkspaceMessage.OpenedMenu({ open, source })
          )
        )
        .children(
          MenuTrigger(h)(h.button.attr("type", "button").children("View")),
          MenuContent(h)(
            MenuCheckboxItem(h)
              .attr("value", "grid")
              .pipe(
                MenuCheckboxItem.checked(
                  model.grid,
                  (grid, { source }) =>
                    WorkspaceMessage.ToggledGrid({ grid, source })
                )
              )
              .children(
                MenuItemIndicator(h).attr("keep-mounted", "").children("✓"),
                "Grid"
              ),
            MenuCheckboxItem(h)
              .attr("value", "wrap")
              .pipe(
                MenuCheckboxItem.checked(
                  model.wrap,
                  (wrap, { source }) =>
                    WorkspaceMessage.ToggledWrap({ wrap, source })
                )
              )
              .children(
                MenuItemIndicator(h).attr("keep-mounted", "").children("✓"),
                "Word wrap"
              ),
            MenuRadioGroup(h)
              .attr("aria-label", "Sort")
              .pipe(
                MenuRadioGroup.value(
                  model.sort,
                  (sort, { source }) =>
                    WorkspaceMessage.ChoseSort({ sort, source })
                )
              )
              .children(
                ...sorts.map((sort) =>
                  MenuRadioItem(h).attr("value", sort).children(
                    MenuItemIndicator(h)("•"),
                    sort
                  )
                )
              )
          )
        ),
      Tree(h)
        .attr("aria-label", "Project files")
        .attr("checkable", "")
        .pipe(
          Tree.value(
            model.selected,
            (selected, { source }) =>
              WorkspaceMessage.Selected({ selected, source })
          ),
          Tree.expanded(
            model.expanded,
            (expanded, { source }) =>
              WorkspaceMessage.Expanded({ expanded, source })
          ),
          Tree.checked(
            model.checked,
            (checked, { source }) =>
              WorkspaceMessage.Checked({ checked, source })
          )
        )
        .children(
          folder(h, "src", ["src/index.ts", "src/app.ts"]),
          folder(h, "docs", ["docs/readme.md"]),
          file(h, "node_modules"),
          file(h, "secrets.env"),
          file(h, "package.json")
        ),
      NumberInput(h)
        .prop("min", ZOOM.min)
        .prop("max", 1000)
        .prop("step", 10)
        .pipe(
          NumberInput.value(
            model.zoom,
            (zoom, { source }) => WorkspaceMessage.Zoomed({ zoom, source })
          )
        )
        .children(
          NumberInputScrubArea(h).attr("pixels-per-step", "2").children(
            h.span.class("scrub").children("Zoom")
          ),
          NumberInputGroup(h)(
            NumberInputControl(h)(h.input.attr("aria-label", "Zoom")),
            NumberInputIncrement(h)(
              h.button.attr("type", "button").attr("aria-label", "Zoom in")
                .children("+")
            )
          )
        ),
      h.output.attr("data-testid", "model").children(JSON.stringify(model))
    )
})
