import {
  PackageInfo,
  PackageInfoDependencies,
  PackageInfoDescription,
  PackageInfoHeader,
  PackageInfoVersion
} from "@/registry/new-york/ui/package-info"
import { Schema } from "effect"
import { Html } from "effect/ui/html"

export const PackageInfoDemo = Html.component({
  name: "PackageInfoDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("flex w-full max-w-md flex-col gap-4").children(
      PackageInfo(h).children(
        PackageInfoHeader(h, { name: "tide-tables", change: "major" }),
        PackageInfoVersion(h, { from: "3.8.2", to: "4.0.0" }),
        PackageInfoDescription(h).children(
          "Returns heights in metres. The board converted from feet, so I took that step out."
        ),
        PackageInfoDependencies(h, {
          "harmonic-constants": "^2.1.0",
          "port-zones": "^1.4.0"
        })
      ),
      PackageInfo(h).children(
        PackageInfoHeader(h, { name: "@harbour/money", change: "added" }),
        PackageInfoVersion(h, { to: "1.0.3" }),
        PackageInfoDescription(h).children(
          "Adds and rounds amounts in any currency."
        )
      ),
      PackageInfo(h).children(
        PackageInfoHeader(h, { name: "feet-to-metres", change: "removed" }),
        PackageInfoVersion(h, { from: "0.9.1" })
      )
    )
})
