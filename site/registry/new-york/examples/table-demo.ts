import { Icon } from "@/registry/new-york/lib/icon"
import {
  ArrowDownIcon,
  ArrowUpIcon,
  ChevronsUpDownIcon
} from "@/registry/new-york/lib/icons"
import { Badge } from "@/registry/new-york/ui/badge"
import { Button } from "@/registry/new-york/ui/button"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow
} from "@/registry/new-york/ui/table"
import { Array as Arr, Order as EffectOrder, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const invoices = [
  { id: "A-1042", client: "Harbour Bakery", status: "Paid", amount: 320 },
  { id: "A-1043", client: "Northlight Studio", status: "Due", amount: 1250 },
  { id: "A-1044", client: "Fennel & Co", status: "Paid", amount: 90 },
  { id: "A-1045", client: "Tidewater Boats", status: "Overdue", amount: 775 },
  { id: "A-1046", client: "Greenhouse Labs", status: "Due", amount: 540 }
] as const

const variants = {
  Paid: "secondary",
  Due: "outline",
  Overdue: "destructive"
} as const

const money = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP"
})

const total = invoices.reduce((sum, { amount }) => sum + amount, 0)

const Order = Schema.Literals(["none", "ascending", "descending"])

const next = {
  none: "ascending",
  ascending: "descending",
  descending: "none"
} as const

const icons = {
  none: ChevronsUpDownIcon,
  ascending: ArrowUpIcon,
  descending: ArrowDownIcon
}

export const TableDemo = Html.component({
  name: "TableDemo",
  model: Schema.Struct({ order: Order }),
  message: UiSchema.TaggedEnum({ ClickedAmount: {} })
}).make({
  init: () => ({ order: "none" }),
  update: ($) => $.evolve({ order: (order) => next[order] }),
  view: (h, model) => {
    const rows = model.order === "none"
      ? invoices
      : Arr.sortWith(
        invoices,
        ({ amount }) => model.order === "ascending" ? amount : -amount,
        EffectOrder.Number
      )

    return Table(h, { label: "Invoices" }).children(
      TableCaption(h).children("Invoices sent this month."),
      TableHeader(h).children(
        TableRow(h).children(
          TableHead(h).children("Invoice"),
          TableHead(h).children("Client"),
          TableHead(h).children("Status"),
          TableHead(h, { class: "text-end" })
            .attr("aria-sort", model.order)
            .children(
              Button(h, { variant: "ghost", size: "sm", class: "-me-2.5" })
                .on("click", { _tag: "ClickedAmount" })
                .children("Amount", Icon(h, icons[model.order]))
            )
        )
      ),
      TableBody(h).children(
        rows.map(({ amount, client, id, status }) =>
          TableRow(h).key(id).children(
            TableCell(h, { class: "font-medium" }).children(id),
            TableCell(h).children(client),
            TableCell(h).children(
              Badge(h, { variant: variants[status] })
                .children(status)
            ),
            TableCell(h, { class: "text-end tabular-nums" }).children(
              money.format(amount)
            )
          )
        )
      ),
      TableFooter(h).children(
        TableRow(h).children(
          TableCell(h).attr("colspan", "3").children("Total"),
          TableCell(h, { class: "text-end tabular-nums" }).children(
            money.format(total)
          )
        )
      )
    )
  }
})
