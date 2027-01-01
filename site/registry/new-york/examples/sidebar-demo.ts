// Register the elements once, at your app's entry point:
// import "@ui-sdk/web/menu"
// import "@ui-sdk/web/tooltip"
import { Icon } from "@/registry/new-york/lib/icon"
import {
  BookOpenIcon,
  ChevronsUpDownIcon,
  InboxIcon,
  SettingsIcon
} from "@/registry/new-york/lib/icons"
import { SproutIcon, WarehouseIcon } from "@/registry/new-york/lib/more-icons"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/registry/new-york/ui/dropdown-menu"
import { Kbd } from "@/registry/new-york/ui/kbd"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarFrame,
  SidebarGroup,
  SidebarHeader,
  SidebarLink,
  SidebarMain,
  SidebarPanel,
  sidebarRowClass,
  SidebarSection,
  SidebarSubLink,
  SidebarTrigger
} from "@/registry/new-york/ui/sidebar"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const sections = [
  {
    name: "Beds",
    icon: SproutIcon,
    pages: ["Sown this week", "Ready to pick", "Resting"]
  },
  { name: "Shed", icon: WarehouseIcon, pages: ["Seeds", "Tools"] },
  { name: "Guides", icon: BookOpenIcon, pages: ["Compost", "Pests"] }
]

const SidebarDemoMessage = UiSchema.TaggedEnum({
  ToggledSidebar: { open: Schema.Boolean },
  ToggledSheet: { open: Schema.Boolean },
  ToggledSection: { name: Schema.String, folded: Schema.Boolean },
  OpenedPage: { page: Schema.String },
  ChoseGarden: { garden: Schema.String },
  ChoseAccountAction: { action: Schema.String }
})

export const SidebarDemo = Html.component({
  name: "SidebarDemo",
  model: Schema.Struct({
    open: Schema.Boolean,
    sheet: Schema.Boolean,
    sections: Schema.Array(Schema.String),
    page: Schema.String,
    garden: Schema.String,
    note: Schema.String
  }),
  message: SidebarDemoMessage
}).make({
  init: () => ({
    open: true,
    sheet: false,
    sections: ["Beds"],
    page: "Ready to pick",
    garden: "Hill Street",
    note: ""
  }),
  update: {
    ToggledSidebar: ($, { open }) => $.evolve({ open: () => open }),
    ToggledSheet: ($, { open }) => $.evolve({ sheet: () => open }),
    // Folded, a section has no room, so its icon opens the sidebar at it.
    ToggledSection: ($, { folded, name }) =>
      $.evolve({
        open: (open) => open || folded,
        sections: (names) => {
          const others = names.filter((other) => other !== name)

          return folded || !names.includes(name) ? [...others, name] : others
        }
      }),
    // The page is behind the sheet, so choosing one puts the sheet away.
    OpenedPage: ($, { page }) =>
      $.evolve({ page: () => page, sheet: () => false, note: () => "" }),
    ChoseGarden: ($, { garden }) => $.evolve({ garden: () => garden }),
    ChoseAccountAction: ($, { action }) =>
      $.evolve({ note: () => `${action} would open here.` })
  },
  view: (h, model) => {
    // A real app links to the page; here `update` stands in for its router.
    const link = (page: string) =>
      h.a.attr("href", "#").on(
        "click",
        SidebarDemoMessage.OpenedPage({ page }),
        { preventDefault: true }
      )

    const badge = (text: string, className: string) =>
      h.span
        .class(
          `grid size-8 shrink-0 place-items-center rounded-lg text-xs font-medium ${className}`
        )
        .attr("aria-hidden", "true")
        .children(text)

    const lines = (first: string, second: string) =>
      h.span.class("grid min-w-0 flex-1 leading-tight").children(
        h.span.class("truncate font-medium").children(first),
        h.span.class("text-muted-foreground truncate text-xs").children(second)
      )

    return Sidebar(h, {
      props: { open: model.open, sheet: model.sheet },
      onEmit: {
        ToggledSidebar: ({ open }) =>
          SidebarDemoMessage.ToggledSidebar({ open }),
        ToggledSheet: ({ open }) => SidebarDemoMessage.ToggledSheet({ open })
      },
      view: (sidebar) =>
        SidebarFrame(h, sidebar, { class: "h-[28rem] rounded-xl border" })
          .children(
            SidebarPanel(h, sidebar, {
              label: "Garden",
              children: [
                SidebarHeader(h).children(
                  DropdownMenu(h)
                    .on(
                      "action",
                      ({ value }) =>
                        SidebarDemoMessage.ChoseGarden({ garden: value })
                    )
                    .children(
                      DropdownMenuTrigger(h)(
                        h.button.class(sidebarRowClass({ size: "lg" })).attr(
                          "type",
                          "button"
                        ).children(
                          badge(
                            model.garden.slice(0, 1),
                            "bg-emerald-700 text-white"
                          ),
                          lines(model.garden, "Community garden"),
                          Icon(h, ChevronsUpDownIcon, {
                            class: sidebar.sheet ? "me-8" : undefined
                          })
                        )
                      ),
                      DropdownMenuContent(h, { class: "w-52" }).children(
                        ["Hill Street", "Canal Side", "Old Station"].map((
                          garden
                        ) =>
                          DropdownMenuItem(h).key(garden).attr("value", garden)
                            .children(garden)
                        )
                      )
                    )
                ),
                SidebarContent(h, { label: "Garden pages" }).children(
                  SidebarGroup(h, { title: "Work" }).children(
                    SidebarLink(h, sidebar, {
                      icon: InboxIcon,
                      label: "Messages",
                      current: model.page === "Messages",
                      link: link("Messages")
                    }).key("Messages"),
                    sections.map(({ icon, name, pages }, index) =>
                      SidebarSection(h, sidebar, {
                        icon,
                        label: name,
                        open: model.sections.includes(name),
                        id: h.id(`section-${index}`),
                        onToggle: SidebarDemoMessage.ToggledSection({
                          name,
                          folded: sidebar.folded
                        })
                      }).children(
                        pages.map((page) =>
                          SidebarSubLink(h, {
                            label: page,
                            current: model.page === page,
                            link: link(page)
                          }).key(page)
                        )
                      )
                    ),
                    SidebarLink(h, sidebar, {
                      icon: SettingsIcon,
                      label: "Settings",
                      current: model.page === "Settings",
                      link: link("Settings")
                    }).key("Settings")
                  )
                ),
                SidebarFooter(h).children(
                  DropdownMenu(h)
                    .on(
                      "action",
                      ({ value }) =>
                        SidebarDemoMessage.ChoseAccountAction({ action: value })
                    )
                    .children(
                      DropdownMenuTrigger(h)(
                        h.button.class(sidebarRowClass({ size: "lg" })).attr(
                          "type",
                          "button"
                        ).children(
                          badge("NB", "bg-muted text-foreground"),
                          lines("Nadia Bloom", "nadia@example.com"),
                          Icon(h, ChevronsUpDownIcon)
                        )
                      ),
                      DropdownMenuContent(h, { class: "w-52" }).attr(
                        "side",
                        "top"
                      ).children(
                        DropdownMenuItem(h).attr("value", "Your profile")
                          .children("Your profile"),
                        DropdownMenuItem(h).attr("value", "Notifications")
                          .children("Notifications")
                      )
                    )
                )
              ]
            }),
            SidebarMain(h, sidebar).children(
              h.div.class("flex h-12 items-center gap-2 border-b px-3 text-sm")
                .children(
                  SidebarTrigger(h, sidebar),
                  h.span.class("truncate font-medium").children(model.page)
                ),
              h.div.class(
                "text-muted-foreground flex flex-1 flex-col gap-3 p-4 text-sm"
              ).children(
                h.output.children(
                  model.note === ""
                    ? `${model.page} at ${model.garden}.`
                    : model.note
                ),
                h.p.children(
                  "Press ",
                  Kbd(h).children("Ctrl"),
                  " or ",
                  Kbd(h).children("⌘"),
                  " with ",
                  Kbd(h).children("B"),
                  " to fold the sidebar."
                )
              )
            )
          )
    })
  }
})
