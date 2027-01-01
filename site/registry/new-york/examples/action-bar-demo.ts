// Register the elements once, at your app's entry point:
// import "@ui-sdk/web/toolbar" and import "@ui-sdk/web/checkbox"
import { Icon } from "@/registry/new-york/lib/icon"
import { FolderIcon, Trash2Icon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import {
  ActionBar,
  ActionBarButton,
  ToolbarButton
} from "@/registry/new-york/ui/action-bar"
import { Checkbox, CheckboxElement } from "@/registry/new-york/ui/checkbox"
import { Schema } from "effect"
import { Component, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"

const Entry = Schema.Struct({
  title: Schema.String,
  day: Schema.String,
  locked: Schema.Boolean
})

const ActionBarDemoMessage = UiSchema.TaggedEnum({
  ToggledEntry: { title: Schema.String },
  ToggledAll: {},
  ClickedArchive: {},
  ClickedDelete: {},
  ClosedBar: {}
})

const SelectAll = Html.ref("ActionBarDemo.selectAll", "ui-checkbox")

const allChecked = (selected: number, all: number) => {
  if (selected === 0) {
    return false
  }

  return selected === all ? true : "indeterminate" as const
}

const count = (many: number) => many === 1 ? "1 entry" : `${many} entries`

export const ActionBarDemo = Html.component({
  name: "ActionBarDemo",
  model: Schema.Struct({
    entries: Schema.Array(Entry),
    selected: Schema.Array(Schema.String),
    note: Schema.String
  }),
  message: ActionBarDemoMessage
}).make({
  init: () => ({
    entries: [
      { title: "Harbour to the point", day: "Mon", locked: false },
      { title: "Night crossing", day: "Tue", locked: true },
      { title: "Fog, stayed in", day: "Wed", locked: false },
      { title: "New sail fitted", day: "Thu", locked: false }
    ],
    selected: [],
    note: "Select entries to act on them."
  }),
  update: {
    ToggledEntry: ($, { title }) =>
      $.evolve({
        selected: (selected) =>
          selected.includes(title)
            ? selected.filter((other) => other !== title)
            : [...selected, title]
      }),
    ToggledAll: ($) =>
      $.evolve({
        selected: (selected) =>
          selected.length === $.model.entries.length
            ? []
            : $.model.entries.map((entry) => entry.title)
      }),
    ClickedArchive: ($) =>
      $.evolve({
        entries: (entries) =>
          entries.filter((entry) => !$.model.selected.includes(entry.title)),
        selected: () => [],
        note: () => `Archived ${count($.model.selected.length)}.`
      }).run(HtmlCommand.focus(SelectAll, () => Component.noop)),
    // Refused as a whole when a signed entry is in the selection.
    ClickedDelete: ($) => {
      const locked = $.model.entries.find((entry) =>
        entry.locked && $.model.selected.includes(entry.title)
      )

      return locked === undefined
        ? $.evolve({
          entries: (entries) =>
            entries.filter((entry) => !$.model.selected.includes(entry.title)),
          selected: () => [],
          note: () => `Deleted ${count($.model.selected.length)}.`
        }).run(HtmlCommand.focus(SelectAll, () => Component.noop))
        : $.evolve({
          note: () => `“${locked.title}” is signed, so it can't be deleted.`
        })
    },
    ClosedBar: ($) =>
      $.evolve({ selected: () => [] })
        .run(HtmlCommand.focus(SelectAll, () => Component.noop))
  },
  view: (h, { entries, note, selected }) =>
    h.div.class("w-full max-w-sm text-sm").children(
      h.table.class("w-full").children(
        h.thead.children(
          h.tr.class("text-muted-foreground border-b text-start").children(
            h.th.class("w-9 py-2 ps-2 text-start").attr("scope", "col")
              .children(
                Checkbox(h).ref(SelectAll)
                  .attr("aria-label", "Select every entry")
                  .pipe(
                    CheckboxElement.checked(
                      allChecked(selected.length, entries.length),
                      () => ActionBarDemoMessage.ToggledAll()
                    )
                  )
              ),
            h.th.class("py-2 text-start font-medium").attr("scope", "col")
              .children("Entry"),
            h.th.class("py-2 pe-2 text-end font-medium").attr("scope", "col")
              .children("Day")
          )
        ),
        h.tbody.children(
          entries.map(({ day, locked, title }) =>
            h.tr.key(title).class(
              cn("border-b", selected.includes(title) && "bg-muted/50")
            ).children(
              h.td.class("py-2 ps-2").children(
                Checkbox(h).attr("aria-label", title).pipe(
                  CheckboxElement.checked(
                    selected.includes(title),
                    () => ActionBarDemoMessage.ToggledEntry({ title })
                  )
                )
              ),
              h.td.class("py-2").children(
                title,
                locked &&
                  h.span.class("text-muted-foreground").children(", signed")
              ),
              h.td.class("text-muted-foreground py-2 pe-2 text-end").children(
                day
              )
            )
          )
        )
      ),
      h.output.class("text-muted-foreground mt-3 block text-center").children(
        note
      ),
      ActionBar(h, {
        props: {
          open: selected.length > 0,
          label: `${selected.length} selected`
        },
        slots: {
          actions: [
            ToolbarButton(h).key("archive").children(
              ActionBarButton(h)
                .on("click", ActionBarDemoMessage.ClickedArchive())
                .children(Icon(h, FolderIcon), "Archive")
            ),
            ToolbarButton(h).key("delete").children(
              ActionBarButton(h, { variant: "destructive" })
                .on("click", ActionBarDemoMessage.ClickedDelete())
                .children(Icon(h, Trash2Icon), "Delete")
            )
          ]
        },
        onEmit: { Closed: () => ActionBarDemoMessage.ClosedBar() }
      })
    )
})
