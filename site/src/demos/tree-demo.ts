import type { IconData } from "#site/lib/icon"
import { Icon } from "#site/lib/icon"
import { ChevronRightIcon, FileIcon, FolderIcon } from "#site/lib/icons"
import { Predicate, Schema } from "effect"
import type { View } from "effect/ui"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  Tree,
  TreeGroup,
  TreeItem,
  TreeItemIndicator,
  TreeItemLabel
} from "ui-effect-sdk/tree"

export const entries = ["tree"]

// Lucide's folder-open, shown in place of the folder while a branch is expanded.
const FolderOpenIcon: IconData = {
  viewBox: "0 0 24 24",
  stroke: true,
  nodes: [["path", {
    d: "m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"
  }]]
}

interface Node {
  readonly value: string
  readonly label: string
  readonly children?: ReadonlyArray<Node>
}

const files: ReadonlyArray<Node> = [
  {
    value: "app",
    label: "app",
    children: [
      { value: "app/layout.tsx", label: "layout.tsx" },
      { value: "app/page.tsx", label: "page.tsx" },
      {
        value: "app/settings",
        label: "settings",
        children: [{ value: "app/settings/page.tsx", label: "page.tsx" }]
      }
    ]
  },
  {
    value: "components",
    label: "components",
    children: [
      { value: "components/button.tsx", label: "button.tsx" },
      { value: "components/card.tsx", label: "card.tsx" }
    ]
  },
  { value: "package.json", label: "package.json" },
  { value: "README.md", label: "README.md" }
]

const Selection = Schema.Union([
  Schema.String,
  Schema.Array(Schema.String),
  Schema.Null
])

const Message = UiSchema.TaggedEnum({
  SelectedFile: { selected: Selection, source: Schema.String },
  ExpandedFolders: {
    expanded: Schema.Array(Schema.String),
    source: Schema.String
  }
})

type Msg = typeof Message.Type

const item = (h: Html.H<Msg>, node: Node): View.Content<Msg> =>
  TreeItem(h).key(node.value).attr("value", node.value).children(
    TreeItemLabel(h)(
      ...(node.children
        ? [
          TreeItemIndicator(h)(Icon(h, ChevronRightIcon)),
          Icon(h, FolderIcon),
          Icon(h, FolderOpenIcon)
        ]
        : [Icon(h, FileIcon)]),
      h.span(node.label)
    ),
    node.children
      ? TreeGroup(h)(...node.children.map((child) => item(h, child)))
      : null
  )

const describe = (selected: typeof Selection.Type): string => {
  if (selected === null) {
    return "nothing"
  }

  return Predicate.isString(selected) ? selected : selected.join(", ")
}

export const Demo = Html.component({
  name: "TreeDemo",
  model: Schema.Struct({
    selected: Selection,
    expanded: Schema.Array(Schema.String),
    source: Schema.String
  }),
  message: Message
}).make({
  init: () => ({
    selected: "app/page.tsx",
    expanded: ["app"],
    source: "none yet"
  }),
  update: {
    SelectedFile: ($, { selected, source }) =>
      $.evolve({ selected: () => selected, source: () => source }),
    ExpandedFolders: ($, { expanded, source }) =>
      $.evolve({ expanded: () => expanded, source: () => source })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      Tree(h)
        .attr("aria-label", "Files")
        .pipe(
          Tree.value(
            model.selected,
            (selected, { source }) => Message.SelectedFile({ selected, source })
          ),
          Tree.expanded(
            model.expanded,
            (expanded, { source }) =>
              Message.ExpandedFolders({ expanded, source })
          )
        )
        .children(...files.map((node) => item(h, node))),
      h.output.attr("data-slot", "output").children(
        `Model: selected ${describe(model.selected)}, open [${
          model.expanded.join(", ")
        }], last change from ${model.source}`
      )
    )
})
