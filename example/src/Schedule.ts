import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Calendar } from "ui-effect-sdk/calendar"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselViewport
} from "ui-effect-sdk/carousel"
import {
  Command,
  CommandInput,
  CommandItem,
  CommandList
} from "ui-effect-sdk/command"
import {
  DatePicker,
  DatePickerContent,
  DatePickerInput,
  DatePickerTrigger
} from "ui-effect-sdk/date-picker"
import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger
} from "ui-effect-sdk/drawer"
import { TokenInput, TokenInputEditor } from "ui-effect-sdk/token-input"

export const HOLIDAY = "2026-12-25"

// A run command's value; the generated binding leaves `action` untyped.
export const CommandPalette = Html.customElement({
  tag: Command.tag,
  events: { ...Command.events, action: Schema.Struct({ value: Schema.String }) }
})

export const FIRST_DAY = "2026-12-01"

export const SLIDES = ["Intro", "Plans", "Locked"] as const

const Date = Schema.NullOr(Schema.String)

export const Token = Schema.Record(Schema.String, Schema.Unknown)

export const Draft = Schema.Array(Schema.Union([Schema.String, Token]))

export const ScheduleModel = Schema.Struct({
  day: Date,
  month: Schema.String,
  due: Date,
  pickerOpen: Schema.Boolean,
  drawerOpen: Schema.Boolean,
  slide: Schema.Number,
  playing: Schema.Boolean,
  ran: Schema.NullOr(Schema.String),
  draft: Draft
})

// Every message says who asked, and the drawer's says why.
export const ScheduleMessage = UiSchema.TaggedEnum({
  PickedDay: { day: Date, source: Schema.String },
  ShowedMonth: { month: Schema.String, source: Schema.String },
  PickedDue: { due: Date, reason: Schema.String, source: Schema.String },
  OpenedPicker: { open: Schema.Boolean, source: Schema.String },
  OpenedDrawer: {
    open: Schema.Boolean,
    reason: Schema.String,
    source: Schema.String
  },
  ShowedSlide: { slide: Schema.Number, source: Schema.String },
  Played: { playing: Schema.Boolean, source: Schema.String },
  Ran: { command: Schema.String },
  Drafted: { draft: Draft, source: Schema.String }
})

const isToken = Schema.is(Token)

const isText = Schema.is(Schema.String)

const tokens = (draft: typeof Draft.Type) =>
  draft.filter((part) => isToken(part)).length

export const Schedule = Html.component({
  name: "Schedule",
  model: ScheduleModel,
  message: ScheduleMessage
}).make({
  init: () => ({
    day: null,
    month: "2026-12",
    due: null,
    pickerOpen: false,
    drawerOpen: false,
    slide: 1,
    playing: false,
    ran: null,
    draft: ["Plan "]
  }),
  update: {
    // Refused: nothing on the holiday.
    PickedDay: (
      $,
      { day }
    ) => (day === HOLIDAY ? $.model : $.evolve({ day: () => day })),
    // Refused: no months after January 2027.
    ShowedMonth: (
      $,
      { month }
    ) => (month > "2027-01" ? $.model : $.evolve({ month: () => month })),
    // Refused: nothing due before December, and the picker stays open. Picking
    // any other day closes it.
    PickedDue: (
      $,
      { due, reason }
    ) => (due !== null && due < FIRST_DAY
      ? $.model
      : $.evolve({
        due: () => due,
        pickerOpen: (open) => reason === "item-press" ? false : open
      })),
    OpenedPicker: ($, { open }) => $.evolve({ pickerOpen: () => open }),
    // Refused: an outside press doesn't close the drawer; Escape and Done do.
    OpenedDrawer: ($, { open, reason }) =>
      !open && reason === "outside-press"
        ? $.model
        : $.evolve({ drawerOpen: () => open }),
    // Refused: the last slide (page 3; pages count from 1) is locked.
    ShowedSlide: (
      $,
      { slide }
    ) => (slide >= 3 ? $.model : $.evolve({ slide: () => slide })),
    Played: ($, { playing }) => $.evolve({ playing: () => playing }),
    // Refused: Delete everything never runs. The highlight stays ui-sdk's.
    Ran: (
      $,
      { command }
    ) => (command === "delete-all"
      ? $.model
      : $.evolve({ ran: () => command })),
    // Refused: at most one token, and no "!".
    Drafted: ($, { draft }) =>
      tokens(draft) > 1 ||
        draft.some((part) => isText(part) && part.includes("!"))
        ? $.model
        : $.evolve({ draft: () => draft })
  },
  view: (h, model) =>
    h.main.class("payment").children(
      h.h1("Schedule"),
      Calendar(h)
        .attr("aria-label", "Day")
        .pipe(
          Calendar.value(
            Date,
            model.day,
            (day, { source }) => ScheduleMessage.PickedDay({ day, source })
          ),
          Calendar.month(
            Schema.String,
            model.month,
            (month, { source }) =>
              ScheduleMessage.ShowedMonth({ month, source })
          )
        ),
      DatePicker(h)
        .pipe(
          DatePicker.value(
            Date,
            model.due,
            (due, { reason, source }) =>
              ScheduleMessage.PickedDue({ due, reason, source })
          ),
          DatePicker.open(
            model.pickerOpen,
            (open, { source }) => ScheduleMessage.OpenedPicker({ open, source })
          )
        )
        .children(
          DatePickerInput(h)(h.input.attr("aria-label", "Due date")),
          DatePickerTrigger(h)(
            h.button.attr("type", "button").children("Choose due date")
          ),
          DatePickerContent(h)
        ),
      Drawer(h)
        .pipe(
          Drawer.open(
            model.drawerOpen,
            (open, { reason, source }) =>
              ScheduleMessage.OpenedDrawer({ open, reason, source })
          )
        )
        .children(
          DrawerTrigger(h)(h.button.attr("type", "button").children("Filters")),
          DrawerBackdrop(h),
          DrawerContent(h)(
            DrawerTitle(h)("Filters"),
            DrawerDescription(h)("Narrow down the results."),
            DrawerClose(h)(h.button.attr("type", "button").children("Done"))
          )
        ),
      Carousel(h)
        .attr("aria-label", "Slides")
        .pipe(
          Carousel.page(
            model.slide,
            (slide, { source }) =>
              ScheduleMessage.ShowedSlide({ slide, source })
          ),
          Carousel.playing(
            model.playing,
            (playing, { source }) => ScheduleMessage.Played({ playing, source })
          )
        )
        .children(
          CarouselViewport(h)(
            CarouselContent(h)(...SLIDES.map((slide) => CarouselItem(h)(slide)))
          ),
          CarouselPrevious(h)(
            h.button.attr("type", "button").children("Previous slide")
          ),
          CarouselNext(h)(
            h.button.attr("type", "button").children("Next slide")
          )
        ),
      CommandPalette(h)
        .attr("aria-label", "Commands")
        .on("action", ({ value }) => ScheduleMessage.Ran({ command: value }))
        .children(
          CommandInput(h)(h.input.attr("aria-label", "Search commands")),
          CommandList(h)(
            CommandItem(h).attr("value", "new-file").children("New file"),
            CommandItem(h).attr("value", "delete-all").children(
              "Delete everything"
            ),
            CommandItem(h).attr("value", "rename").children("Rename")
          )
        ),
      TokenInput(h)
        .pipe(
          TokenInput.value(
            Draft,
            model.draft,
            (draft, { source }) => ScheduleMessage.Drafted({ draft, source })
          )
        )
        .children(TokenInputEditor(h).attr("aria-label", "Prompt")),
      h.output.attr("data-testid", "model").children(JSON.stringify(model))
    )
})
