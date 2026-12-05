// Pairs of bound elements that share an event path: a Combobox in a Dialog, a
// Select in a Popover, a Menu in a Drawer, a Number Input in Tabs and a Switch
// in an Accordion. Each outer and inner key has a rule that refuses or
// rewrites some changes, so example/e2e/combos.spec.ts can check that one
// element's refusal doesn't stop the other working.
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
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList
} from "ui-effect-sdk/combobox"
import {
  Dialog,
  DialogBackdrop,
  DialogContent,
  DialogTitle,
  DialogTrigger
} from "ui-effect-sdk/dialog"
import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger
} from "ui-effect-sdk/drawer"
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuItemIndicator,
  MenuTrigger
} from "ui-effect-sdk/menu"
import {
  NumberInput,
  NumberInputControl,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue
} from "ui-effect-sdk/select"
import { Switch, SwitchThumb } from "ui-effect-sdk/switch"
import { Tabs, TabsList, TabsPanel, TabsTab } from "ui-effect-sdk/tabs"

export const Fruit = Schema.Literals(["apple", "banana", "cherry"])

export const Currency = Schema.Literals(["GBP", "EUR", "USD"])

export const CombosModel = Schema.Struct({
  dialogOpen: Schema.Boolean,
  fruit: Schema.NullOr(Fruit),
  popoverOpen: Schema.Boolean,
  currency: Schema.NullOr(Currency),
  drawerOpen: Schema.Boolean,
  menuOpen: Schema.Boolean,
  grid: Schema.Boolean,
  wrap: Schema.Boolean,
  tab: Schema.NullOr(Schema.String),
  quantity: Schema.NullOr(Schema.Number),
  faq: Schema.Array(Schema.String),
  email: Schema.Boolean,
  sms: Schema.Boolean
})

export const CombosMessage = UiSchema.TaggedEnum({
  OpenedDialog: { open: Schema.Boolean },
  ChoseFruit: { fruit: Schema.NullOr(Fruit) },
  OpenedPopover: { open: Schema.Boolean },
  ChoseCurrency: { currency: Schema.NullOr(Currency) },
  OpenedDrawer: { open: Schema.Boolean, reason: Schema.String },
  OpenedMenu: { open: Schema.Boolean },
  ToggledGrid: { grid: Schema.Boolean },
  ToggledWrap: { wrap: Schema.Boolean },
  ChoseTab: { tab: Schema.NullOr(Schema.String) },
  ChoseQuantity: { quantity: Schema.NullOr(Schema.Number) },
  OpenedFaq: { faq: Schema.Array(Schema.String) },
  ToggledEmail: { email: Schema.Boolean },
  ToggledSms: { sms: Schema.Boolean }
})

export const MAX_QUANTITY = 10

export const Combos = Html.component({
  name: "Combos",
  model: CombosModel,
  message: CombosMessage
}).make({
  init: () => ({
    dialogOpen: false,
    fruit: null,
    popoverOpen: false,
    currency: null,
    drawerOpen: false,
    menuOpen: false,
    grid: false,
    wrap: false,
    tab: "general",
    quantity: 1,
    faq: [],
    email: false,
    sms: false
  }),
  update: {
    // Closing is refused until a fruit is chosen.
    OpenedDialog: ($, { open }) =>
      !open && $.model.fruit === null
        ? $.model
        : $.evolve({ dialogOpen: () => open }),
    // Bananas are out of stock.
    ChoseFruit: ($, { fruit }) =>
      fruit === "banana" ? $.model : $.evolve({ fruit: () => fruit }),
    // Closing is refused until a currency is chosen.
    OpenedPopover: ($, { open }) =>
      !open && $.model.currency === null
        ? $.model
        : $.evolve({ popoverOpen: () => open }),
    // USD isn't available.
    ChoseCurrency: ($, { currency }) =>
      currency === "USD" ? $.model : $.evolve({ currency: () => currency }),
    // A press outside doesn't close the drawer.
    OpenedDrawer: ($, { open, reason }) =>
      !open && reason === "outside-press"
        ? $.model
        : $.evolve({ drawerOpen: () => open }),
    OpenedMenu: ($, { open }) => $.evolve({ menuOpen: () => open }),
    ToggledGrid: ($, { grid }) => $.evolve({ grid: () => grid }),
    // Word wrap isn't available.
    ToggledWrap: ($) => $.model,
    // The billing tab is refused.
    ChoseTab: ($, { tab }) =>
      tab === "billing" ? $.model : $.evolve({ tab: () => tab }),
    // Clamped to the stock.
    ChoseQuantity: ($, { quantity }) =>
      $.evolve({
        quantity: () =>
          quantity === null ? null : Math.min(quantity, MAX_QUANTITY)
      }),
    // Rewritten: one answer open at a time.
    OpenedFaq: ($, { faq }) =>
      $.evolve({
        faq: () => faq.filter((item) => !$.model.faq.includes(item))
      }),
    ToggledEmail: ($, { email }) => $.evolve({ email: () => email }),
    // Text alerts aren't available.
    ToggledSms: ($) => $.model
  },
  view: (h, model) =>
    h.main.class("payment").children(
      h.h1("Combinations"),
      Dialog(h)
        .pipe(
          Dialog.open(
            model.dialogOpen,
            (open) => CombosMessage.OpenedDialog({ open })
          )
        )
        .children(
          DialogTrigger(h)(
            h.button.attr("type", "button").children("Choose fruit")
          ),
          DialogBackdrop(h),
          DialogContent(h)(
            DialogTitle(h)("Fruit order"),
            Combobox(h)
              .pipe(
                Combobox.value(
                  Schema.NullOr(Fruit),
                  model.fruit,
                  (fruit) => CombosMessage.ChoseFruit({ fruit })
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
              )
          )
        ),
      Popover(h)
        .pipe(
          Popover.open(
            model.popoverOpen,
            (open) => CombosMessage.OpenedPopover({ open })
          )
        )
        .children(
          PopoverTrigger(h)(
            h.button.attr("type", "button").children("Payment options")
          ),
          PopoverContent(h)(
            PopoverTitle(h)("Payment options"),
            Select(h)
              .pipe(
                Select.value(
                  Schema.NullOr(Currency),
                  model.currency,
                  (currency) => CombosMessage.ChoseCurrency({ currency })
                )
              )
              .children(
                SelectLabel(h)("Currency"),
                SelectTrigger(h)(
                  h.button.attr("type", "button").children(SelectValue(h))
                ),
                SelectContent(h)(
                  ...Currency.literals.map((c) =>
                    SelectItem(h).attr("value", c).children(c)
                  )
                )
              ),
            PopoverClose(h)(h.button.attr("type", "button").children("Done"))
          )
        ),
      Drawer(h)
        .pipe(
          Drawer.open(
            model.drawerOpen,
            (open, { reason }) => CombosMessage.OpenedDrawer({ open, reason })
          )
        )
        .children(
          DrawerTrigger(h)(h.button.attr("type", "button").children("Filters")),
          DrawerBackdrop(h),
          DrawerContent(h)(
            DrawerTitle(h)("Filters"),
            Menu(h)
              .pipe(
                Menu.open(
                  model.menuOpen,
                  (open) => CombosMessage.OpenedMenu({ open })
                )
              )
              .children(
                MenuTrigger(h)(
                  h.button.attr("type", "button").children("View")
                ),
                MenuContent(h)(
                  MenuCheckboxItem(h)
                    .attr("value", "grid")
                    .pipe(
                      MenuCheckboxItem.checked(
                        model.grid,
                        (grid) => CombosMessage.ToggledGrid({ grid })
                      )
                    )
                    .children(
                      MenuItemIndicator(h).attr("keep-mounted", "").children(
                        "✓"
                      ),
                      "Grid"
                    ),
                  MenuCheckboxItem(h)
                    .attr("value", "wrap")
                    .pipe(
                      MenuCheckboxItem.checked(
                        model.wrap,
                        (wrap) => CombosMessage.ToggledWrap({ wrap })
                      )
                    )
                    .children(
                      MenuItemIndicator(h).attr("keep-mounted", "").children(
                        "✓"
                      ),
                      "Word wrap"
                    )
                )
              ),
            DrawerClose(h)(h.button.attr("type", "button").children("Done"))
          )
        ),
      Tabs(h)
        .pipe(Tabs.value(model.tab, (tab) => CombosMessage.ChoseTab({ tab })))
        .children(
          TabsList(h).attr("aria-label", "Sections").children(
            ...["general", "billing"].map((tab) =>
              TabsTab(h).attr("value", tab).children(
                h.button.attr("type", "button").children(tab)
              )
            )
          ),
          TabsPanel(h).attr("value", "general").children(
            NumberInput(h)
              .prop("min", 0)
              .pipe(
                NumberInput.value(
                  model.quantity,
                  (quantity) => CombosMessage.ChoseQuantity({ quantity })
                )
              )
              .children(
                NumberInputGroup(h)(
                  NumberInputControl(h)(h.input.attr("aria-label", "Quantity")),
                  NumberInputIncrement(h)(
                    h.button.attr("type", "button").attr(
                      "aria-label",
                      "Increase"
                    )
                      .children("+")
                  )
                )
              )
          ),
          TabsPanel(h).attr("value", "billing").children("Billing settings.")
        ),
      Accordion(h)
        .attr("aria-label", "Notifications")
        .pipe(
          Accordion.value(model.faq, (faq) => CombosMessage.OpenedFaq({ faq }))
        )
        .children(
          AccordionItem(h).attr("value", "alerts").children(
            AccordionHeader(h)(
              h.h3(
                AccordionTrigger(h)(
                  h.button.attr("type", "button").children("Alerts")
                )
              )
            ),
            AccordionPanel(h)(
              h.label.class("row").children(
                Switch(h)
                  .attr("aria-label", "Email alerts")
                  .pipe(
                    Switch.checked(
                      model.email,
                      (email) => CombosMessage.ToggledEmail({ email })
                    )
                  )
                  .children(SwitchThumb(h)),
                "Email alerts"
              ),
              h.label.class("row").children(
                Switch(h)
                  .attr("aria-label", "Text alerts")
                  .pipe(
                    Switch.checked(
                      model.sms,
                      (sms) => CombosMessage.ToggledSms({ sms })
                    )
                  )
                  .children(SwitchThumb(h)),
                "Text alerts"
              )
            )
          ),
          AccordionItem(h).attr("value", "privacy").children(
            AccordionHeader(h)(
              h.h3(
                AccordionTrigger(h)(
                  h.button.attr("type", "button").children("Privacy")
                )
              )
            ),
            AccordionPanel(h)("About privacy.")
          )
        ),
      h.output.attr("data-testid", "model").children(JSON.stringify(model))
    )
})
