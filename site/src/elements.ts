// Loads @ui-sdk/web entries, which define their custom elements when they run.
// The browser runs them once hydration has started (see docs/server-rendering.md).
const loaders = new Map<string, () => Promise<object>>([
  ["accordion", () => import("@ui-sdk/web/accordion")],
  ["alert-dialog", () => import("@ui-sdk/web/alert-dialog")],
  ["autocomplete", () => import("@ui-sdk/web/autocomplete")],
  ["avatar", () => import("@ui-sdk/web/avatar")],
  ["button", () => import("@ui-sdk/web/button")],
  ["calendar", () => import("@ui-sdk/web/calendar")],
  ["carousel", () => import("@ui-sdk/web/carousel")],
  ["checkbox", () => import("@ui-sdk/web/checkbox")],
  ["collapsible", () => import("@ui-sdk/web/collapsible")],
  ["color-picker", () => import("@ui-sdk/web/color-picker")],
  ["combobox", () => import("@ui-sdk/web/combobox")],
  ["command", () => import("@ui-sdk/web/command")],
  ["date-input", () => import("@ui-sdk/web/date-input")],
  ["date-picker", () => import("@ui-sdk/web/date-picker")],
  ["dialog", () => import("@ui-sdk/web/dialog")],
  ["drawer", () => import("@ui-sdk/web/drawer")],
  ["field", () => import("@ui-sdk/web/field")],
  ["file-input", () => import("@ui-sdk/web/file-input")],
  ["hover-card", () => import("@ui-sdk/web/hover-card")],
  ["image-cropper", () => import("@ui-sdk/web/image-cropper")],
  ["input", () => import("@ui-sdk/web/input")],
  ["label", () => import("@ui-sdk/web/label")],
  ["listbox", () => import("@ui-sdk/web/listbox")],
  ["menu", () => import("@ui-sdk/web/menu")],
  ["menubar", () => import("@ui-sdk/web/menubar")],
  ["meter", () => import("@ui-sdk/web/meter")],
  ["navigation-menu", () => import("@ui-sdk/web/navigation-menu")],
  ["number-input", () => import("@ui-sdk/web/number-input")],
  ["otp-input", () => import("@ui-sdk/web/otp-input")],
  ["overlays", () => import("@ui-sdk/web/overlays")],
  ["pagination", () => import("@ui-sdk/web/pagination")],
  ["password-input", () => import("@ui-sdk/web/password-input")],
  ["popover", () => import("@ui-sdk/web/popover")],
  ["preferences", () => import("@ui-sdk/web/preferences")],
  ["progress", () => import("@ui-sdk/web/progress")],
  ["radio", () => import("@ui-sdk/web/radio")],
  ["rating", () => import("@ui-sdk/web/rating")],
  ["resizable", () => import("@ui-sdk/web/resizable")],
  ["scroll-area", () => import("@ui-sdk/web/scroll-area")],
  ["segmented-control", () => import("@ui-sdk/web/segmented-control")],
  ["select", () => import("@ui-sdk/web/select")],
  ["separator", () => import("@ui-sdk/web/separator")],
  ["slider", () => import("@ui-sdk/web/slider")],
  ["stepper", () => import("@ui-sdk/web/stepper")],
  ["switch", () => import("@ui-sdk/web/switch")],
  ["tabs", () => import("@ui-sdk/web/tabs")],
  ["textarea", () => import("@ui-sdk/web/textarea")],
  ["time-input", () => import("@ui-sdk/web/time-input")],
  ["timeline", () => import("@ui-sdk/web/timeline")],
  ["toast", () => import("@ui-sdk/web/toast")],
  ["toggle", () => import("@ui-sdk/web/toggle")],
  ["token-input", () => import("@ui-sdk/web/token-input")],
  ["toolbar", () => import("@ui-sdk/web/toolbar")],
  ["tooltip", () => import("@ui-sdk/web/tooltip")],
  ["tree", () => import("@ui-sdk/web/tree")],
  ["trigger-menu", () => import("@ui-sdk/web/trigger-menu")],
  ["waterfall", () => import("@ui-sdk/web/waterfall")],
  // Not ui-sdk's: the widget example/src/transfer-list/ builds.
  [
    "transfer-list",
    () => import("../../example/src/transfer-list/elements.ts")
  ]
])

/** Defines the elements of the given entries, such as `["switch", "field"]`. */
export const defineElements = async (
  entries: Iterable<string>
): Promise<void> => {
  await Promise.all(
    Array.from(new Set(entries), (entry) => loaders.get(entry)?.())
  )
}
