// Register the elements once, at your app's entry point: import "@ui-sdk/web/collapsible"
import { Icon } from "@/registry/new-york/lib/icon"
import { CheckIcon, CopyIcon } from "@/registry/new-york/lib/icons"
import { Button } from "@/registry/new-york/ui/button"
import {
  Collapsible,
  Commit,
  CommitFile,
  CommitFiles,
  CommitHeader
} from "@/registry/new-york/ui/commit"
import { Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const HASH = "7c41e0b95d2f83a6e1c07b4f92d85a3e6f10bc27"

const CommitDemoMessage = UiSchema.TaggedEnum({
  ToggledFiles: { open: Schema.Boolean },
  ClickedCopy: {},
  CopiedHash: {},
  FailedCopy: {}
})

const CopyHash = Command.make(
  "CommitDemo.CopyHash",
  {},
  () =>
    Effect.tryPromise(() => navigator.clipboard.writeText(HASH)).pipe(
      Effect.as(CommitDemoMessage.CopiedHash()),
      Effect.orElseSucceed(() => CommitDemoMessage.FailedCopy())
    )
)

export const CommitDemo = Html.component({
  name: "CommitDemo",
  model: Schema.Struct({
    open: Schema.Boolean,
    copy: Schema.Literals(["idle", "copied", "failed"])
  }),
  message: CommitDemoMessage
}).make({
  init: () => ({ open: true, copy: "idle" as const }),
  update: {
    ToggledFiles: ($, { open }) => $.evolve({ open: () => open }),
    ClickedCopy: ($) => $.run(CopyHash.make()),
    CopiedHash: ($) => $.evolve({ copy: () => "copied" as const }),
    FailedCopy: ($) => $.evolve({ copy: () => "failed" as const })
  },
  view: (h, model) =>
    h.div.class("flex w-full max-w-lg flex-col gap-3").children(
      Commit(h)
        .pipe(
          Collapsible.open(
            model.open,
            (open) => CommitDemoMessage.ToggledFiles({ open })
          )
        )
        .children(
          CommitHeader(
            h,
            {
              message: "Hold a berth while its payment clears",
              hash: HASH,
              author: "Ines Duarte",
              time: "2 hours ago"
            },
            Button(h, { variant: "ghost", size: "icon" })
              .attr("aria-label", "Copy the commit's hash")
              .on("click", CommitDemoMessage.ClickedCopy())
              .children(
                Icon(h, model.copy === "copied" ? CheckIcon : CopyIcon)
              )
          ),
          CommitFiles(h).children(
            CommitFile(h, {
              path: "src/booking/hold.ts",
              status: "added",
              added: 64
            }),
            CommitFile(h, {
              path: "src/booking/checkout.ts",
              status: "modified",
              added: 18,
              removed: 7
            }),
            CommitFile(h, {
              path: "src/booking/berth.ts",
              status: "renamed"
            }),
            CommitFile(h, {
              path: "src/booking/legacy-lock.ts",
              status: "deleted",
              removed: 41
            })
          )
        ),
      h.output.class("text-muted-foreground min-h-5 text-sm").children(
        {
          idle: "",
          copied: "Copied all 40 characters of the hash.",
          failed: "The browser blocked the clipboard."
        }[model.copy]
      )
    )
})
