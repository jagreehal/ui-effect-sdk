import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger
} from "ui-effect-sdk/accordion"
import { Checkbox, CheckboxIndicator } from "ui-effect-sdk/checkbox"
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList
} from "ui-effect-sdk/combobox"
import {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement
} from "ui-effect-sdk/number-input"
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger
} from "ui-effect-sdk/popover"
import { Radio, RadioGroup, RadioIndicator } from "ui-effect-sdk/radio"
import { Tabs, TabsList, TabsPanel, TabsTab } from "ui-effect-sdk/tabs"
import { Textarea } from "ui-effect-sdk/textarea"
import { Toggle, ToggleGroup } from "ui-effect-sdk/toggle"

export const Fruit = Schema.Literals(["apple", "banana", "cherry"])

export const Days = ["mon", "tue", "wed"] as const

export const MAX_QUANTITY = 10

export const PreferencesModel = Schema.Struct({
  locked: Schema.Boolean,
  bold: Schema.Boolean,
  tab: Schema.NullOr(Schema.String),
  speed: Schema.NullOr(Schema.String),
  days: Schema.Array(Schema.String),
  share: Schema.Boolean,
  fruit: Schema.NullOr(Fruit),
  quantity: Schema.NullOr(Schema.Number),
  faq: Schema.Array(Schema.String),
  notes: Schema.String
})

export type PreferencesModel = typeof PreferencesModel.Type

// Every message says who asked: "mouse", "keyboard", "agent", ...
export const PreferencesMessage = UiSchema.TaggedEnum({
  Locked: { locked: Schema.Boolean, source: Schema.String },
  Bolded: { bold: Schema.Boolean, source: Schema.String },
  ChoseTab: { tab: Schema.NullOr(Schema.String), source: Schema.String },
  ChoseSpeed: { speed: Schema.NullOr(Schema.String), source: Schema.String },
  ChoseDays: { days: Schema.Array(Schema.String), source: Schema.String },
  Shared: { open: Schema.Boolean, source: Schema.String },
  ChoseFruit: { fruit: Schema.NullOr(Fruit), source: Schema.String },
  ChoseQuantity: {
    quantity: Schema.NullOr(Schema.Number),
    source: Schema.String
  },
  OpenedFaq: { faq: Schema.Array(Schema.String), source: Schema.String },
  WroteNotes: { notes: Schema.String, source: Schema.String }
})

// While locked, every change but unlocking is refused.
const unlessLocked = <Next>(
  model: PreferencesModel,
  next: () => Next
): Next | PreferencesModel => model.locked ? model : next()

export const Preferences = Html.component({
  name: "Preferences",
  model: PreferencesModel,
  message: PreferencesMessage
}).make({
  init: () => ({
    locked: false,
    bold: false,
    tab: "general",
    speed: "standard",
    days: ["mon"],
    share: false,
    fruit: null,
    quantity: 1,
    faq: [],
    notes: ""
  }),
  update: {
    Locked: ($, { locked }) => $.evolve({ locked: () => locked }),
    Bolded: ($, { bold }) =>
      unlessLocked($.model, () => $.evolve({ bold: () => bold })),
    ChoseTab: ($, { tab }) =>
      unlessLocked($.model, () => $.evolve({ tab: () => tab })),
    ChoseSpeed: ($, { speed }) =>
      unlessLocked($.model, () => $.evolve({ speed: () => speed })),
    // At most two days.
    ChoseDays: ($, { days }) =>
      unlessLocked(
        $.model,
        () => (days.length > 2 ? $.model : $.evolve({ days: () => days }))
      ),
    Shared: ($, { open }) =>
      unlessLocked($.model, () => $.evolve({ share: () => open })),
    // Bananas are out of stock.
    ChoseFruit: ($, { fruit }) =>
      unlessLocked(
        $.model,
        () => (fruit === "banana" ? $.model : $.evolve({ fruit: () => fruit }))
      ),
    // Clamped to the stock.
    ChoseQuantity: ($, { quantity }) =>
      unlessLocked(
        $.model,
        () =>
          $.evolve({
            quantity: () => (quantity === null
              ? null
              : Math.min(quantity, MAX_QUANTITY))
          })
      ),
    // Rewritten: one answer open at a time.
    OpenedFaq: ($, { faq }) =>
      unlessLocked(
        $.model,
        () =>
          $.evolve({
            faq: () => faq.filter((item) => !$.model.faq.includes(item))
          })
      ),
    // Refused past 20 characters.
    WroteNotes: ($, { notes }) =>
      unlessLocked(
        $.model,
        () => (notes.length > 20 ? $.model : $.evolve({ notes: () => notes }))
      )
  },
  view: (h, model) =>
    h.main.class("payment").children(
      h.h1("Preferences"),
      h.label.class("row").children(
        Checkbox(h)
          .pipe(
            Checkbox.checked(
              model.locked,
              (locked, { source }) =>
                PreferencesMessage.Locked({ locked: locked === true, source })
            )
          )
          .children(
            CheckboxIndicator(h).attr("aria-hidden", "true").children("✓")
          ),
        "Lock settings"
      ),
      Toggle(h)
        .pipe(
          Toggle.pressed(
            model.bold,
            (bold, { source }) => PreferencesMessage.Bolded({ bold, source })
          )
        )
        .children(
          h.button.attr("type", "button").attr("aria-label", "Bold").children(
            "B"
          )
        ),
      Tabs(h)
        .pipe(
          Tabs.value(
            model.tab,
            (tab, { source }) => PreferencesMessage.ChoseTab({ tab, source })
          )
        )
        .children(
          TabsList(h).attr("aria-label", "Sections").children(
            TabsTab(h).attr("value", "general").children(
              h.button.attr("type", "button").children("General")
            ),
            TabsTab(h).attr("value", "advanced").children(
              h.button.attr("type", "button").children("Advanced")
            )
          ),
          TabsPanel(h).attr("value", "general").children("General settings."),
          TabsPanel(h).attr("value", "advanced").children("Advanced settings.")
        ),
      RadioGroup(h)
        .attr("aria-label", "Shipping speed")
        .pipe(
          RadioGroup.value(
            model.speed,
            (speed, { source }) =>
              PreferencesMessage.ChoseSpeed({ speed, source })
          )
        )
        .children(
          ...["standard", "express"].map((speed) =>
            h.label.class("row").children(
              Radio(h).attr("value", speed).children(RadioIndicator(h)),
              speed
            )
          )
        ),
      ToggleGroup(h)
        .attr("aria-label", "Days")
        .prop("multiple", true)
        .pipe(
          ToggleGroup.value(
            model.days,
            (days, { source }) => PreferencesMessage.ChoseDays({ days, source })
          )
        )
        .children(...Days.map((day) =>
          Toggle(h).attr("value", day).children(
            h.button.attr("type", "button").children(day)
          )
        )),
      Popover(h)
        .pipe(
          Popover.open(
            model.share,
            (open, { source }) => PreferencesMessage.Shared({ open, source })
          )
        )
        .children(
          PopoverTrigger(h)(h.button.attr("type", "button").children("Share")),
          PopoverContent(h)(
            PopoverTitle(h)("Share settings"),
            PopoverClose(h)(h.button.attr("type", "button").children("Done"))
          )
        ),
      Combobox(h)
        .pipe(
          Combobox.value(
            Schema.NullOr(Fruit),
            model.fruit,
            (fruit, { source }) =>
              PreferencesMessage.ChoseFruit({ fruit, source })
          )
        )
        .children(
          ComboboxLabel(h)("Fruit"),
          ComboboxInput(h)(h.input.attr("placeholder", "Search fruits")),
          ComboboxContent(h)(
            ComboboxList(h)(
              ...Fruit.literals.map((fruit) =>
                ComboboxItem(h).attr("value", fruit).children(fruit)
              )
            )
          )
        ),
      NumberInput(h)
        .prop("min", 0)
        .pipe(
          NumberInput.value(
            model.quantity,
            (quantity, { source }) =>
              PreferencesMessage.ChoseQuantity({ quantity, source })
          )
        )
        .children(
          NumberInputGroup(h)(
            NumberInputDecrement(h)(
              h.button.attr("type", "button").attr("aria-label", "Decrease")
                .children("−")
            ),
            NumberInputControl(h)(h.input.attr("aria-label", "Quantity")),
            NumberInputIncrement(h)(
              h.button.attr("type", "button").attr("aria-label", "Increase")
                .children("+")
            )
          )
        ),
      Accordion(h)
        .attr("aria-label", "FAQ")
        .pipe(
          Accordion.value(
            model.faq,
            (faq, { source }) => PreferencesMessage.OpenedFaq({ faq, source })
          )
        )
        .children(
          ...["shipping", "returns"].map((item) =>
            AccordionItem(h).attr("value", item).children(
              AccordionHeader(h)(
                h.h3(
                  AccordionTrigger(h)(
                    h.button.attr("type", "button").children(item)
                  )
                )
              ),
              AccordionPanel(h)(`About ${item}.`)
            )
          )
        ),
      Textarea.text(h, {
        input: h.textarea.attr("aria-label", "Notes"),
        value: model.notes,
        onChange: (notes, { source }) =>
          PreferencesMessage.WroteNotes({ notes, source })
      }),
      h.output.attr("data-testid", "model").children(JSON.stringify(model))
    )
})
