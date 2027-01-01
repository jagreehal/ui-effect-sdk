import { Icon } from "@/registry/new-york/lib/icon"
import { ChevronRightIcon } from "@/registry/new-york/lib/icons"
import {
  Announcement,
  AnnouncementBadge,
  AnnouncementLink,
  AnnouncementTitle
} from "@/registry/new-york/ui/announcement"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const AnnouncementDemoMessage = UiSchema.TaggedEnum({ OpenedNotes: {} })

export const AnnouncementDemo = Html.component({
  name: "AnnouncementDemo",
  model: Schema.Struct({ opened: Schema.Boolean }),
  message: AnnouncementDemoMessage
}).make({
  init: () => ({ opened: false }),
  update: { OpenedNotes: ($) => $.evolve({ opened: () => true }) },
  view: (h, model) =>
    h.div.class("flex w-full min-w-0 flex-col items-center gap-3").children(
      AnnouncementLink(h)
        .attr("href", "#")
        // A real app links to the page; here `update` stands in for its router.
        .on("click", AnnouncementDemoMessage.OpenedNotes(), {
          preventDefault: true
        })
        .children(
          AnnouncementBadge(h).children("New"),
          AnnouncementTitle(h).children(
            "Offline maps, and routes you can share"
          ),
          Icon(h, ChevronRightIcon, {
            class: "size-3.5 shrink-0 rtl:rotate-180"
          })
        ),
      h.output.class("text-muted-foreground min-h-5 text-sm").children(
        model.opened ? "The release notes would open here." : ""
      ),
      Announcement(h).children(
        AnnouncementBadge(h, { variant: "info" }).children("Notice"),
        AnnouncementTitle(h).children("Maps are read-only on Sunday, 6 to 7 am")
      ),
      Announcement(h).children(
        AnnouncementBadge(h, { variant: "success" }).children("Fixed"),
        AnnouncementTitle(h).children("Photo uploads are quick again")
      ),
      Announcement(h).children(
        AnnouncementBadge(h, { variant: "warning" }).children("Trial"),
        AnnouncementTitle(h).children("Three days left to pick a plan")
      ),
      Announcement(h).children(
        AnnouncementBadge(h, { variant: "destructive" }).children("Outage"),
        AnnouncementTitle(h).children("Search is down, and we're on it")
      ),
      Announcement(h).children(
        AnnouncementTitle(h).children("Only a line of news, without a badge")
      )
    )
})
