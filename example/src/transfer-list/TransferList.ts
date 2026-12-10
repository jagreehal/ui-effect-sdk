import { Schema } from "effect"
import { Html } from "effect/ui/html"
import { change, controlled } from "ui-effect-sdk"

const Value = Schema.Array(Schema.String)

const TransferListElement = Html.customElement({
  tag: "transfer-list",
  properties: { value: Value },
  events: { valuechange: change(Value) }
})

export const TransferList = Object.assign(TransferListElement, {
  value: controlled<"value", "valuechange", typeof Value.Type>(
    "value",
    "valuechange"
  )
})

export const TransferListAvailableLabel = Html.customElement({
  tag: "transfer-list-available-label"
})

export const TransferListAssignedLabel = Html.customElement({
  tag: "transfer-list-assigned-label"
})

export const TransferListAvailable = Html.customElement({
  tag: "transfer-list-available"
})

export const TransferListAssigned = Html.customElement({
  tag: "transfer-list-assigned"
})

export const TransferListAvailableOption = Html.customElement({
  tag: "transfer-list-available-option"
})

export const TransferListAssignedOption = Html.customElement({
  tag: "transfer-list-assigned-option"
})

/** Holds a `<button>` that moves the selected people to Assigned. */
export const TransferListAssign = Html.customElement({
  tag: "transfer-list-assign"
})

/** Holds a `<button>` that moves the selected people to Available. */
export const TransferListUnassign = Html.customElement({
  tag: "transfer-list-unassign"
})

/** A live region: put what `update` did here, with `refused` when it said no. */
export const TransferListStatus = Html.customElement({
  tag: "transfer-list-status",
  properties: { refused: Schema.Boolean }
})
