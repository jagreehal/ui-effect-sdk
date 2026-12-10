import { createParts, wrappedButton } from "@ui-sdk/web"
import { transferList } from "./transfer-list.ts"

createParts(transferList, {
  root: {
    tag: "transfer-list",
    display: "block",
    api: ["setValue", "assign", "unassign"]
  },
  "available-label": { tag: "transfer-list-available-label", display: "block" },
  "assigned-label": { tag: "transfer-list-assigned-label", display: "block" },
  available: { tag: "transfer-list-available", display: "block" },
  assigned: { tag: "transfer-list-assigned", display: "block" },
  "available-option": {
    tag: "transfer-list-available-option",
    display: "block"
  },
  "assigned-option": { tag: "transfer-list-assigned-option", display: "block" },
  assign: {
    tag: "transfer-list-assign",
    target: wrappedButton,
    display: "contents"
  },
  unassign: {
    tag: "transfer-list-unassign",
    target: wrappedButton,
    display: "contents"
  },
  status: { tag: "transfer-list-status", display: "block" }
})
