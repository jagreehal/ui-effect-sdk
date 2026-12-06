// Register the elements once, at your app's entry point: import "@ui-sdk/web/tree"
import { Icon } from "@/registry/new-york/lib/icon"
import {
  ChevronRightIcon,
  FileIcon,
  FolderIcon
} from "@/registry/new-york/lib/icons"
import {
  Tree,
  TreeGroup,
  TreeIndicator,
  TreeItem,
  TreeLabel,
  TreeRoot
} from "@/registry/new-york/ui/tree"
import { Predicate, Schema } from "effect"
import type { View } from "effect/ui"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

interface Node {
  readonly value: string
  readonly children?: ReadonlyArray<Node>
}

const files: ReadonlyArray<Node> = [
  {
    value: "src",
    children: [{ value: "src/main.ts" }, { value: "src/app.ts" }]
  },
  { value: ".env" },
  { value: "package.json" }
]

const Selection = Schema.Union([
  Schema.String,
  Schema.Array(Schema.String),
  Schema.Null
])

const TreeDemoMessage = UiSchema.TaggedEnum({
  SelectedFile: { selected: Selection },
  ExpandedFolders: { expanded: Schema.Array(Schema.String) }
})

type Msg = typeof TreeDemoMessage.Type

const name = (value: string) => value.split("/").at(-1) ?? value

const item = (h: Html.H<Msg>, node: Node): View.Content<Msg> =>
  TreeItem(h).key(node.value).attr("value", node.value).children(
    TreeLabel(h).children(
      ...(node.children
        ? [
          TreeIndicator(h).children(Icon(h, ChevronRightIcon)),
          Icon(h, FolderIcon)
        ]
        : [Icon(h, FileIcon)]),
      h.span(name(node.value))
    ),
    node.children
      ? TreeGroup(h).children(...node.children.map((child) => item(h, child)))
      : null
  )

export const TreeDemo = Html.component({
  name: "TreeDemo",
  model: Schema.Struct({
    selected: Selection,
    expanded: Schema.Array(Schema.String)
  }),
  message: TreeDemoMessage
}).make({
  init: () => ({ selected: "src/main.ts", expanded: ["src"] }),
  update: {
    // Refused: .env stays unselected, so nothing shows its secrets.
    SelectedFile: ($, { selected }) =>
      selected === ".env" ? $.model : $.evolve({ selected: () => selected }),
    ExpandedFolders: ($, { expanded }) => $.evolve({ expanded: () => expanded })
  },
  view: (h, model) =>
    h.div.class("flex flex-col items-center gap-3").children(
      TreeRoot(h)
        .attr("aria-label", "Files")
        .pipe(
          Tree.value(
            model.selected,
            (selected) => TreeDemoMessage.SelectedFile({ selected })
          ),
          Tree.expanded(
            model.expanded,
            (expanded) => TreeDemoMessage.ExpandedFolders({ expanded })
          )
        )
        .children(...files.map((node) => item(h, node))),
      h.p.class("text-muted-foreground text-sm").children(
        `Selected: ${
          Predicate.isString(model.selected) ? model.selected : "nothing"
        }`
      )
    )
})
