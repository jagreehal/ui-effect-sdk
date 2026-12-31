// Register the elements once, at your app's entry point: import "@ui-sdk/web/dialog"
import { Icon } from "@/registry/new-york/lib/icon"
import {
  FileTextIcon,
  LoaderIcon,
  RotateCwIcon,
  TriangleAlertIcon,
  XIcon
} from "@/registry/new-york/lib/icons"
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
  AttachmentTrigger
} from "@/registry/new-york/ui/attachment"
import {
  Dialog,
  DialogBackdrop,
  DialogCloseButton,
  DialogContent,
  DialogTitle,
  DialogTrigger
} from "@/registry/new-york/ui/dialog"
import { Schema, Stream } from "effect"
import { Component, Subscription, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"

const pictures = new Map([
  ["dunes.jpg", "bg-linear-to-b from-sky-300 via-amber-200 to-amber-600"],
  ["harbor.jpg", "bg-linear-to-b from-rose-300 via-indigo-400 to-slate-800"],
  ["forest.jpg", "bg-linear-to-b from-lime-200 via-emerald-500 to-emerald-950"]
])

const Upload = Schema.Struct({
  name: Schema.String,
  size: Schema.String,
  state: Schema.Literals(["uploading", "error", "done"]),
  percent: Schema.Number
})

const describe = ({ percent, size, state }: typeof Upload.Type) =>
  ({
    uploading: `Uploading, ${percent}%`,
    error: "The connection dropped",
    done: size
  })[state]

const AttachmentDemoMessage = UiSchema.TaggedEnum({
  RemovedPicture: { name: Schema.String },
  RemovedFile: { name: Schema.String },
  RetriedFile: { name: Schema.String },
  ReceivedProgress: {}
})

const List = Html.ref("AttachmentDemo.list", "div")

export const AttachmentDemo = Html.component({
  name: "AttachmentDemo",
  model: Schema.Struct({
    pictures: Schema.Array(Schema.String),
    files: Schema.Array(Upload),
    note: Schema.String
  }),
  message: AttachmentDemoMessage
}).make({
  init: () => ({
    pictures: [...pictures.keys()],
    files: [
      {
        name: "route-map.pdf",
        size: "2.1 MB",
        state: "uploading",
        percent: 40
      },
      { name: "tide-table.csv", size: "18 KB", state: "error", percent: 0 },
      { name: "packing-list.md", size: "4 KB", state: "done", percent: 100 }
    ],
    note: "Press a picture to see it larger."
  }),
  update: {
    RemovedPicture: ($, { name }) =>
      $.evolve({
        pictures: (all) => all.filter((picture) => picture !== name),
        note: () => `Removed ${name}.`
      }).run(HtmlCommand.focus(List, () => Component.noop)),
    RemovedFile: ($, { name }) =>
      $.evolve({
        files: (files) => files.filter((file) => file.name !== name),
        note: () => `Removed ${name}.`
      }).run(HtmlCommand.focus(List, () => Component.noop)),
    RetriedFile: ($, { name }) =>
      $.evolve({
        files: (files) =>
          files.map((file) =>
            file.name === name
              ? { ...file, state: "uploading" as const, percent: 0 }
              : file
          ),
        note: () => `Trying ${name} again.`
      }).run(HtmlCommand.focus(List, () => Component.noop)),
    // A timer stands in for the request's progress.
    ReceivedProgress: ($) =>
      $.evolve({
        files: (files) =>
          files.map((file) =>
            file.state === "uploading"
              ? {
                ...file,
                percent: Math.min(100, file.percent + 4),
                state: file.percent + 4 >= 100
                  ? "done" as const
                  : "uploading" as const
              }
              : file
          )
      })
  },
  subscriptions: ({ model }) =>
    model.files.some(({ state }) => state === "uploading")
      ? [
        Subscription.make(
          "progress",
          Stream.tick("150 millis").pipe(
            Stream.map(() => AttachmentDemoMessage.ReceivedProgress())
          )
        )
      ]
      : [],
  view: (h, model) =>
    h.div
      .ref(List)
      .class("flex w-full max-w-sm flex-col gap-3 outline-none")
      .attrs({ tabindex: "-1", role: "group", "aria-label": "Attachments" })
      .children(
        AttachmentGroup(h).children(
          model.pictures.map((name) =>
            Attachment(h, { orientation: "vertical" }).key(name).children(
              AttachmentMedia(h, { class: pictures.get(name) }),
              AttachmentContent(h, { class: "pt-0!" }).children(
                AttachmentTitle(h).children(name),
                AttachmentDescription(h).children("Picture")
              ),
              Dialog(h).children(
                DialogTrigger(h)(
                  AttachmentTrigger(h).attr("aria-label", `Preview ${name}`)
                ),
                DialogBackdrop(h),
                DialogContent(h).children(
                  DialogTitle(h).children(name),
                  h.div.class(`aspect-4/3 rounded-lg ${pictures.get(name)}`)
                    .attrs({ role: "img", "aria-label": name }),
                  DialogCloseButton(h)
                )
              ),
              AttachmentActions(h).children(
                AttachmentAction(h, { variant: "secondary" })
                  .attr("aria-label", `Remove ${name}`)
                  .on("click", AttachmentDemoMessage.RemovedPicture({ name }))
                  .children(Icon(h, XIcon))
              )
            )
          )
        ),
        model.files.map((file) =>
          Attachment(h, { state: file.state, class: "w-full" }).key(file.name)
            .children(
              AttachmentMedia(h).children(
                file.state === "uploading"
                  ? Icon(h, LoaderIcon, {
                    class: "size-4 animate-spin motion-reduce:animate-none"
                  })
                  : Icon(
                    h,
                    file.state === "error" ? TriangleAlertIcon : FileTextIcon
                  )
              ),
              AttachmentContent(h).children(
                AttachmentTitle(h).children(file.name),
                AttachmentDescription(h).children(
                  describe(file)
                )
              ),
              AttachmentActions(h, { class: "pe-1" }).children(
                file.state === "error" && AttachmentAction(h)
                  .key("retry")
                  .attr("aria-label", `Retry ${file.name}`)
                  .on(
                    "click",
                    AttachmentDemoMessage.RetriedFile({ name: file.name })
                  )
                  .children(Icon(h, RotateCwIcon)),
                AttachmentAction(h)
                  .key("remove")
                  .attr("aria-label", `Remove ${file.name}`)
                  .on(
                    "click",
                    AttachmentDemoMessage.RemovedFile({ name: file.name })
                  )
                  .children(Icon(h, XIcon))
              )
            )
        ),
        h.output.class("text-muted-foreground text-sm").children(model.note)
      )
})
