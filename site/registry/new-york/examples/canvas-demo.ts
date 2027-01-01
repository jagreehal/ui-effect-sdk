import { Icon } from "@/registry/new-york/lib/icon"
import { PlusIcon } from "@/registry/new-york/lib/icons"
import { Button } from "@/registry/new-york/ui/button"
import {
  Canvas,
  CanvasEdge,
  CanvasNode,
  CanvasPanel
} from "@/registry/new-york/ui/canvas"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const LIMIT = 7

type Edge = typeof CanvasEdge.Type

const nodes: ReadonlyArray<typeof CanvasNode.Type> = [
  {
    id: "ask",
    x: 0,
    y: 100,
    title: "Question",
    description: "A customer writes in",
    footer: "Starts here",
    place: "start"
  },
  {
    id: "search",
    x: 250,
    y: 100,
    title: "Search",
    description: "Looks through the help pages",
    footer: "4 pages read",
    place: "middle"
  },
  {
    id: "draft",
    x: 500,
    y: 0,
    title: "Draft",
    description: "Writes an answer from what it found",
    footer: "Running",
    place: "middle"
  },
  {
    id: "person",
    x: 500,
    y: 200,
    title: "Ask a person",
    description: "Hands over when nothing fits",
    footer: "Not needed yet",
    place: "middle"
  },
  {
    id: "reply",
    x: 750,
    y: 100,
    title: "Reply",
    description: "Sends the answer",
    footer: "Waiting",
    place: "end"
  }
]

const edges: ReadonlyArray<Edge> = [
  { source: "ask", target: "search", kind: "plain" },
  { source: "search", target: "draft", kind: "active" },
  { source: "search", target: "person", kind: "pending" },
  { source: "draft", target: "reply", kind: "pending" }
]

/** Whether the links already lead from `from` to `to`. */
const leads = (
  edges: ReadonlyArray<Edge>,
  from: string,
  to: string
): boolean =>
  from === to ||
  edges.some((edge) => edge.source === from && leads(edges, edge.target, to))

const CanvasDemoMessage = UiSchema.TaggedEnum({
  MovedNode: { id: Schema.String, x: Schema.Number, y: Schema.Number },
  ConnectedNodes: { source: Schema.String, target: Schema.String },
  DisconnectedNodes: { source: Schema.String, target: Schema.String },
  DeletedNode: { id: Schema.String },
  ClickedAdd: {}
})

export const CanvasDemo = Html.component({
  name: "CanvasDemo",
  model: Schema.Struct({
    nodes: Schema.Array(CanvasNode),
    edges: Schema.Array(CanvasEdge),
    added: Schema.Number,
    note: Schema.String
  }),
  message: CanvasDemoMessage
}).make({
  init: () => ({
    nodes,
    edges,
    added: 0,
    note: "Drag a card, or pull a link from the dot on its right."
  }),
  update: ($, message) => {
    const { model } = $

    const title = (id: string) =>
      model.nodes.find((node) => node.id === id)?.title ?? id

    const say = (note: string) => $.evolve({ note: () => note })

    return CanvasDemoMessage.match(message, {
      MovedNode: ({ id, x, y }) =>
        $.evolve({
          nodes: (nodes) =>
            nodes.map((node) => node.id === id ? { ...node, x, y } : node)
        }),
      ConnectedNodes: ({ source, target }) => {
        if (
          model.edges.some((edge) =>
            edge.source === source && edge.target === target
          )
        ) {
          return say(`${title(source)} already leads to ${title(target)}.`)
        }

        // Refused: a loop would never finish.
        if (leads(model.edges, target, source)) {
          return say(
            `${title(target)} already leads to ${
              title(source)
            }, so that link would go round for ever.`
          )
        }

        return $.evolve({
          edges: (edges) => [...edges, { source, target, kind: "pending" }],
          note: () => `${title(source)} now leads to ${title(target)}.`
        })
      },
      DisconnectedNodes: ({ source, target }) =>
        $.evolve({
          edges: (edges) =>
            edges.filter((edge) =>
              edge.source !== source || edge.target !== target
            ),
          note: () => `${title(source)} no longer leads to ${title(target)}.`
        }),
      DeletedNode: ({ id }) =>
        // Refused: with no question there's nothing to answer.
        id === "ask"
          ? say("The workflow starts at Question, so it stays.")
          : $.evolve({
            nodes: (nodes) => nodes.filter((node) => node.id !== id),
            edges: (edges) =>
              edges.filter((edge) => edge.source !== id && edge.target !== id),
            note: () => `Deleted ${title(id)} and its links.`
          }),
      ClickedAdd: () => {
        if (model.nodes.length >= LIMIT) {
          return say(`A workflow takes ${LIMIT} steps at most.`)
        }

        const added = model.added + 1

        return $.evolve({
          added: () => added,
          nodes: (nodes) => [...nodes, {
            id: `step-${added}`,
            x: 250 * (added % 3),
            y: 330,
            title: `Step ${added}`,
            description: "Link it to the rest",
            footer: "New",
            place: "middle"
          }],
          note: () => `Added Step ${added}.`
        })
      }
    })
  },
  view: (h, model) =>
    h.div.class("flex w-full flex-col gap-3").children(
      h.div.class("relative").children(
        Canvas(h, {
          props: {
            label: "Support workflow",
            nodes: model.nodes,
            edges: model.edges
          },
          onEmit: {
            Moved: ({ id, x, y }) => CanvasDemoMessage.MovedNode({ id, x, y }),
            Connected: ({ source, target }) =>
              CanvasDemoMessage.ConnectedNodes({ source, target }),
            Disconnected: ({ source, target }) =>
              CanvasDemoMessage.DisconnectedNodes({ source, target }),
            Deleted: ({ id }) => CanvasDemoMessage.DeletedNode({ id })
          }
        }),
        CanvasPanel(h).children(
          Button(h, { variant: "ghost", size: "sm" })
            .on("click", CanvasDemoMessage.ClickedAdd())
            .children(Icon(h, PlusIcon), "Add step")
        )
      ),
      h.output.class("text-muted-foreground text-sm").children(model.note)
    )
})
