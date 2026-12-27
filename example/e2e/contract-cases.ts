// What the contract suite (contract.spec.ts) mounts for each element, and the
// values it drives each key through. The keys come from ui-sdk's manifest; a
// key with no case here fails the suite, so an upgrade can't add one unseen.
import type { Page } from "@playwright/test"

export interface KeyCase {
  /** The Model's value at start. */
  readonly initial: unknown
  /** What the agent asks for, with `set<Key>` unless `action` says otherwise. */
  readonly request: unknown
  /** What `update` writes instead; left out for keys with only two values. */
  readonly rewrite?: unknown
  /** One thing a person does that asks for a change. */
  readonly person?: (page: Page) => Promise<void>
  /** The agent's step, when it isn't `set<Key>(request)`. */
  readonly act?: {
    readonly action: string
    readonly args: ReadonlyArray<unknown>
  }
  /** Markup for this key, when it differs from the element's. */
  readonly html?: string
  /** Runs before the change, such as opening the menu an item is in. */
  readonly before?: (page: Page) => Promise<void>
  /** Marks a path that fails today, with why. */
  readonly fixme?: { readonly agent?: string; readonly person?: string }
}

export interface ElementCase {
  /** The element in its composition, as HTML; the harness binds the one named by its tag. */
  readonly html: string
  /** How the agent names it. */
  readonly label: string
  /** Properties set on the element after it mounts, like a list's `items`. */
  readonly props?: Props
  readonly keys: Readonly<Record<string, KeyCase>>
}

/** The properties a case sets that markup can't: a Trigger Menu's and a Waterfall's data. */
export type Props = {
  readonly triggers?: ReadonlyArray<
    { readonly char: string; readonly items: ReadonlyArray<string> }
  >
  readonly items?: ReadonlyArray<Span>
}

interface Span {
  readonly value: string
  readonly label: string
  readonly start: number
  readonly duration: number
  readonly children?: ReadonlyArray<Span>
}

/**
 * Keys the agent's snapshot leaves out today. The suite fails when any other
 * key is missing from the snapshot, and when one of these shows up where it
 * isn't expected, so an upstream change to the snapshot can't go unnoticed.
 * `shownAt` is the one value the key does show at; without it, it never does.
 */
export interface SnapshotOmission {
  readonly reason: string
  readonly shownAt?: boolean
}

const whileClosed: SnapshotOmission = {
  reason: "ui-sdk's snapshot shows this overlay's open state only while closed",
  shownAt: false
}

const viaMenu: SnapshotOmission = {
  reason: "not in ui-sdk's snapshot; the agent acts through the menu's press"
}

export const notInSnapshot: ReadonlyMap<string, SnapshotOmission> = new Map([
  ["ui-alert-dialog open", whileClosed],
  ["ui-dialog open", whileClosed],
  ["ui-popover open", whileClosed],
  ["ui-menu-checkbox-item checked", viaMenu],
  ["ui-menu-radio-group value", viaMenu]
])

const click = (selector: string) => (page: Page) =>
  page.locator(selector).first().click()

const press = (selector: string, key: string) => async (page: Page) => {
  await page.locator(selector).first().focus()
  await page.keyboard.press(key)
}

const items = (tag: string, values: ReadonlyArray<string>) =>
  values.map((v) => `<${tag} value="${v}">${v}</${tag}>`).join("")

const open = { initial: false, request: true } as const

export const cases = {
  "ui-accordion": {
    label: "FAQ",
    html: `<ui-accordion aria-label="FAQ">${
      ["shipping", "returns", "warranty"].map((v) =>
        `<ui-accordion-item value="${v}"><ui-accordion-header><h3><ui-accordion-trigger><button>${v}</button></ui-accordion-trigger></h3></ui-accordion-header><ui-accordion-panel>About ${v}.</ui-accordion-panel></ui-accordion-item>`
      ).join("")
    }</ui-accordion>`,
    keys: {
      value: {
        initial: [],
        request: ["shipping"],
        rewrite: ["returns"],
        person: click("ui-accordion-item[value=warranty] button")
      }
    }
  },
  "ui-alert-dialog": {
    label: "Delete project",
    html:
      `<ui-alert-dialog><ui-alert-dialog-trigger><button>Delete project</button></ui-alert-dialog-trigger><ui-alert-dialog-content><ui-alert-dialog-title>Delete this project?</ui-alert-dialog-title><ui-alert-dialog-close><button>Cancel</button></ui-alert-dialog-close></ui-alert-dialog-content></ui-alert-dialog>`,
    keys: {
      open: { ...open, person: click("ui-alert-dialog-trigger button") }
    }
  },
  "ui-autocomplete": {
    label: "Fruit",
    html:
      `<ui-autocomplete><ui-autocomplete-label>Fruit</ui-autocomplete-label><ui-autocomplete-input><input></ui-autocomplete-input><ui-autocomplete-content><ui-autocomplete-list>${
        items("ui-autocomplete-item", ["Apple", "Banana", "Cherry"])
      }</ui-autocomplete-list></ui-autocomplete-content></ui-autocomplete>`,
    keys: {
      value: {
        initial: "",
        request: "Apple",
        rewrite: "Banana",
        person: async (page) => {
          await page.locator("ui-autocomplete input").focus()
          await page.keyboard.type("C")
        }
      },
      open: { ...open, person: press("ui-autocomplete input", "ArrowDown") }
    }
  },
  "ui-calendar": {
    label: "Day",
    html: `<ui-calendar aria-label="Day"></ui-calendar>`,
    keys: {
      value: {
        initial: "2026-10-16",
        request: "2026-10-20",
        rewrite: "2026-10-22",
        person: click("ui-calendar-day[data-value='2026-10-21']")
      },
      month: {
        initial: "2026-10",
        request: "2026-11",
        rewrite: "2026-12",
        person: click("ui-calendar-next button")
      }
    }
  },
  "ui-carousel": {
    label: "Slides",
    html:
      `<ui-carousel aria-label="Slides"><ui-carousel-viewport><ui-carousel-content><ui-carousel-item>One</ui-carousel-item><ui-carousel-item>Two</ui-carousel-item><ui-carousel-item>Three</ui-carousel-item></ui-carousel-content></ui-carousel-viewport><ui-carousel-previous><button>Previous</button></ui-carousel-previous><ui-carousel-next><button>Next</button></ui-carousel-next></ui-carousel>`,
    keys: {
      page: {
        initial: 1,
        request: 2,
        rewrite: 3,
        person: click("ui-carousel-next button")
      },
      playing: open
    }
  },
  "ui-checkbox": {
    label: "Accept terms",
    html:
      `<label><ui-checkbox><ui-checkbox-indicator aria-hidden="true">✓</ui-checkbox-indicator></ui-checkbox>Accept terms</label>`,
    keys: {
      checked: {
        initial: false,
        request: true,
        rewrite: "indeterminate",
        person: click("ui-checkbox")
      }
    }
  },
  "ui-checkbox-group": {
    label: "Toppings",
    html: `<ui-checkbox-group aria-label="Toppings">${
      ["cheese", "olives", "peppers"].map((v) =>
        `<label><ui-checkbox value="${v}"><ui-checkbox-indicator aria-hidden="true">✓</ui-checkbox-indicator></ui-checkbox>${v}</label>`
      ).join("")
    }</ui-checkbox-group>`,
    keys: {
      value: {
        initial: [],
        request: ["cheese"],
        rewrite: ["olives"],
        person: click("ui-checkbox[value=peppers]")
      }
    }
  },
  "ui-collapsible": {
    label: "Order details",
    html:
      `<ui-collapsible><ui-collapsible-trigger><button>Order details</button></ui-collapsible-trigger><ui-collapsible-panel>2 × Linen shirt</ui-collapsible-panel></ui-collapsible>`,
    keys: {
      open: { ...open, person: click("ui-collapsible-trigger button") }
    }
  },
  "ui-color-picker": {
    label: "Brand color",
    html:
      `<ui-color-picker aria-label="Brand color"><ui-color-picker-area><ui-color-picker-area-thumb></ui-color-picker-area-thumb></ui-color-picker-area><ui-color-picker-slider channel="hue"><ui-color-picker-slider-thumb></ui-color-picker-slider-thumb></ui-color-picker-slider><ui-color-picker-input><input aria-label="Hex"></ui-color-picker-input></ui-color-picker>`,
    keys: {
      value: {
        initial: "#0ea5e9",
        request: "#ff0000",
        rewrite: "#00ff00",
        person: async (page) => {
          await page.getByLabel("Hex").fill("#123456")
          await page.keyboard.press("Enter")
        }
      }
    }
  },
  "ui-combobox": {
    label: "Fruit",
    html:
      `<ui-combobox><ui-combobox-label>Fruit</ui-combobox-label><ui-combobox-input><input></ui-combobox-input><ui-combobox-content><ui-combobox-list>${
        items("ui-combobox-item", ["apple", "banana", "cherry"])
      }</ui-combobox-list></ui-combobox-content></ui-combobox>`,
    keys: {
      open: { ...open, person: press("ui-combobox input", "ArrowDown") },
      value: {
        initial: null,
        request: "apple",
        rewrite: "banana",
        person: async (page) => {
          await page.locator("ui-combobox input").focus()
          await page.keyboard.press("ArrowDown")
          await page.getByRole("option", { name: "cherry" }).click()
        }
      }
    }
  },
  "ui-command": {
    label: "Search commands",
    html:
      `<ui-command><ui-command-input><input aria-label="Search commands"></ui-command-input><ui-command-list>${
        items("ui-command-item", ["new-file", "settings"])
      }</ui-command-list></ui-command>`,
    keys: {
      pages: { initial: [], request: ["files"], rewrite: ["settings"] }
    }
  },
  "ui-date-input": {
    label: "Start date",
    html:
      `<ui-field><ui-field-label>Start date</ui-field-label><ui-date-input></ui-date-input></ui-field>`,
    keys: {
      value: { initial: null, request: "2026-11-02", rewrite: "2026-11-03" }
    }
  },
  "ui-date-picker": {
    label: "Due date",
    html:
      `<ui-date-picker><ui-date-picker-input><input aria-label="Due date"></ui-date-picker-input><ui-date-picker-trigger><button>Choose date</button></ui-date-picker-trigger><ui-date-picker-content></ui-date-picker-content></ui-date-picker>`,
    keys: {
      value: { initial: null, request: "2026-10-16", rewrite: "2026-10-20" },
      month: { initial: "2026-10", request: "2026-11", rewrite: "2026-12" },
      open: { ...open, person: click("ui-date-picker-trigger button") }
    }
  },
  "ui-dialog": {
    label: "Edit profile",
    html:
      `<ui-dialog><ui-dialog-trigger><button>Edit profile</button></ui-dialog-trigger><ui-dialog-backdrop></ui-dialog-backdrop><ui-dialog-content><ui-dialog-title>Profile</ui-dialog-title><ui-dialog-close><button>Close</button></ui-dialog-close></ui-dialog-content></ui-dialog>`,
    keys: {
      open: { ...open, person: click("ui-dialog-trigger button") }
    }
  },
  "ui-drawer": {
    label: "Filters",
    html:
      `<ui-drawer snap-points="0.25,0.5,1"><ui-drawer-trigger><button>Filters</button></ui-drawer-trigger><ui-drawer-backdrop></ui-drawer-backdrop><ui-drawer-content><ui-drawer-title>Filters</ui-drawer-title><ui-drawer-close><button>Done</button></ui-drawer-close></ui-drawer-content></ui-drawer>`,
    keys: {
      open: { ...open, person: click("ui-drawer-trigger button") },
      snapPoint: {
        initial: 0.25,
        request: 0.5,
        rewrite: 1,
        // The drawer reports a snap point only while it's open.
        html:
          `<ui-drawer snap-points="0.25,0.5,1" default-open><ui-drawer-content><ui-drawer-title>Filters</ui-drawer-title></ui-drawer-content></ui-drawer>`
      }
    }
  },
  "ui-file-input": {
    label: "Attachments",
    html:
      `<ui-file-input aria-label="Attachments" multiple><ui-file-input-dropzone><ui-file-input-trigger><button>Browse files</button></ui-file-input-trigger></ui-file-input-dropzone></ui-file-input>`,
    keys: {
      value: {
        initial: [],
        request: [],
        fixme: {
          agent: "an agent can't send a File: the bridge lists no action for it"
        },
        person: async (page) => {
          await page.locator("ui-file-input input[type=file]").setInputFiles({
            name: "notes.txt",
            mimeType: "text/plain",
            buffer: Buffer.from("notes")
          })
        }
      }
    }
  },
  "ui-hover-card": {
    label: "@hollis",
    html:
      `<ui-hover-card><ui-hover-card-trigger><a href="#hollis">@hollis</a></ui-hover-card-trigger><ui-hover-card-content><p>Hollis Grant</p></ui-hover-card-content></ui-hover-card>`,
    keys: {
      open: { ...open, person: (page) => page.getByText("@hollis").hover() }
    }
  },
  "ui-image-cropper": {
    label: "Cover photo",
    html:
      `<ui-image-cropper aria-label="Cover photo" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300'/%3E"><ui-image-cropper-viewport><ui-image-cropper-image><img alt="Cover"></ui-image-cropper-image><ui-image-cropper-selection></ui-image-cropper-selection></ui-image-cropper-viewport></ui-image-cropper>`,
    keys: {
      crop: {
        initial: {
          x: 0,
          y: 0,
          width: 100,
          height: 100,
          rotation: 0,
          flipX: false,
          flipY: false
        },
        request: {
          x: 10,
          y: 10,
          width: 100,
          height: 100,
          rotation: 0,
          flipX: false,
          flipY: false
        },
        rewrite: {
          x: 20,
          y: 20,
          width: 100,
          height: 100,
          rotation: 0,
          flipX: false,
          flipY: false
        },
        person: press("ui-image-cropper-selection", "ArrowRight")
      }
    }
  },
  "ui-input": {
    label: "Search",
    html: `<ui-input><input aria-label="Search"></ui-input>`,
    keys: {
      value: {
        initial: "",
        request: "shoes",
        rewrite: "boots",
        person: (page) => page.getByLabel("Search").fill("hats")
      }
    }
  },
  "ui-listbox": {
    label: "Toppings",
    html: `<ui-listbox aria-label="Toppings">${
      items("ui-listbox-item", ["basil", "olive", "tomato"])
    }</ui-listbox>`,
    keys: {
      value: {
        initial: null,
        request: "basil",
        rewrite: "olive",
        person: click("ui-listbox-item[value=tomato]")
      }
    }
  },
  "ui-menu": {
    label: "Actions",
    html:
      `<ui-menu><ui-menu-trigger><button>Actions</button></ui-menu-trigger><ui-menu-content>${
        items("ui-menu-item", ["rename", "duplicate"])
      }</ui-menu-content></ui-menu>`,
    keys: { open: { ...open, person: click("ui-menu-trigger button") } }
  },
  "ui-menu-sub": {
    label: "Open recent",
    html:
      `<ui-menu><ui-menu-trigger><button>File</button></ui-menu-trigger><ui-menu-content><ui-menu-sub delay="0"><ui-menu-sub-trigger>Open recent</ui-menu-sub-trigger><ui-menu-sub-content>${
        items("ui-menu-item", ["notes", "plan"])
      }</ui-menu-sub-content></ui-menu-sub></ui-menu-content></ui-menu>`,
    keys: {
      open: {
        ...open,
        before: click("ui-menu-trigger button"),
        person: click("ui-menu-sub-trigger")
      }
    }
  },
  "ui-menu-checkbox-item": {
    label: "View",
    html:
      `<ui-menu><ui-menu-trigger><button>View</button></ui-menu-trigger><ui-menu-content><ui-menu-checkbox-item value="grid" close-on-select="false">Show grid</ui-menu-checkbox-item></ui-menu-content></ui-menu>`,
    keys: {
      checked: {
        ...open,
        // A menu item is pressed through its menu.
        act: { action: "press", args: ["Show grid"] },
        before: click("ui-menu-trigger button"),
        person: click("ui-menu-checkbox-item")
      }
    }
  },
  "ui-menu-radio-group": {
    label: "View",
    html:
      `<ui-menu><ui-menu-trigger><button>View</button></ui-menu-trigger><ui-menu-content><ui-menu-radio-group aria-label="Density">${
        ["compact", "comfortable", "spacious"].map((v) =>
          `<ui-menu-radio-item value="${v}" close-on-select="false">${v}</ui-menu-radio-item>`
        ).join("")
      }</ui-menu-radio-group></ui-menu-content></ui-menu>`,
    keys: {
      value: {
        initial: "compact",
        request: "comfortable",
        rewrite: "spacious",
        act: { action: "press", args: ["comfortable"] },
        before: click("ui-menu-trigger button"),
        person: click("ui-menu-radio-item[value=spacious]")
      }
    }
  },
  "ui-navigation-menu": {
    label: "Main",
    html: `<ui-navigation-menu aria-label="Main"><ui-navigation-menu-list>${
      ["guides", "api"].map((v) =>
        `<ui-navigation-menu-item value="${v}"><ui-navigation-menu-trigger><button>${v}</button></ui-navigation-menu-trigger><ui-navigation-menu-content><ui-navigation-menu-link><a href="#${v}">${v} home</a></ui-navigation-menu-link></ui-navigation-menu-content></ui-navigation-menu-item>`
      ).join("")
    }</ui-navigation-menu-list><ui-navigation-menu-viewport></ui-navigation-menu-viewport></ui-navigation-menu>`,
    keys: {
      value: {
        initial: null,
        request: "guides",
        rewrite: "api",
        person: click("ui-navigation-menu-item[value=api] button")
      }
    }
  },
  "ui-number-input": {
    label: "Quantity",
    html:
      `<ui-number-input min="0"><ui-number-input-group><ui-number-input-decrement><button aria-label="Decrease">−</button></ui-number-input-decrement><ui-number-input-control><input aria-label="Quantity"></ui-number-input-control><ui-number-input-increment><button aria-label="Increase">+</button></ui-number-input-increment></ui-number-input-group></ui-number-input>`,
    keys: {
      value: {
        initial: 1,
        request: 3,
        rewrite: 5,
        person: click("ui-number-input-increment button")
      }
    }
  },
  "ui-otp-input": {
    label: "Verification code",
    html:
      `<ui-otp-input max-length="4" aria-label="Verification code"><ui-otp-input-group><ui-otp-input-slot></ui-otp-input-slot><ui-otp-input-slot></ui-otp-input-slot><ui-otp-input-slot></ui-otp-input-slot><ui-otp-input-slot></ui-otp-input-slot></ui-otp-input-group></ui-otp-input>`,
    keys: {
      value: { initial: "", request: "1234", rewrite: "5678" }
    }
  },
  "ui-pagination": {
    label: "Pages",
    html:
      `<ui-pagination aria-label="Pages" page-count="10"><ui-pagination-list><ui-pagination-item><ui-pagination-previous><button>Previous</button></ui-pagination-previous></ui-pagination-item><ui-pagination-item><ui-pagination-next><button>Next</button></ui-pagination-next></ui-pagination-item></ui-pagination-list></ui-pagination>`,
    keys: {
      page: {
        initial: 1,
        request: 2,
        rewrite: 3,
        person: click("ui-pagination-next button")
      }
    }
  },
  "ui-password-input": {
    label: "Password",
    html:
      `<ui-password-input><input type="password" aria-label="Password"><ui-password-input-toggle><button aria-label="Show password">Show</button></ui-password-input-toggle></ui-password-input>`,
    keys: {
      value: {
        initial: "",
        request: "secret",
        rewrite: "hunter2",
        person: (page) =>
          page.getByRole("textbox", { name: "Password" }).fill("letmein")
      },
      visible: { ...open, person: click("ui-password-input-toggle button") }
    }
  },
  "ui-popover": {
    label: "Share",
    html:
      `<ui-popover><ui-popover-trigger><button>Share</button></ui-popover-trigger><ui-popover-content><ui-popover-title>Share this document</ui-popover-title><ui-popover-close><button>Done</button></ui-popover-close></ui-popover-content></ui-popover>`,
    keys: { open: { ...open, person: click("ui-popover-trigger button") } }
  },
  "ui-radio-group": {
    label: "Speed",
    html: `<ui-radio-group aria-label="Speed">${
      ["standard", "express", "overnight"].map((v) =>
        `<label><ui-radio value="${v}"><ui-radio-indicator></ui-radio-indicator></ui-radio>${v}</label>`
      ).join("")
    }</ui-radio-group>`,
    keys: {
      value: {
        initial: null,
        request: "standard",
        rewrite: "express",
        person: click("ui-radio[value=overnight]")
      }
    }
  },
  "ui-rating": {
    label: "Rating",
    html: `<ui-rating aria-label="Rating"></ui-rating>`,
    keys: { value: { initial: null, request: 3, rewrite: 4 } }
  },
  "ui-resizable": {
    label: "Resize files",
    html:
      `<ui-resizable><ui-resizable-panel>Files</ui-resizable-panel><ui-resizable-handle aria-label="Resize files"></ui-resizable-handle><ui-resizable-panel>Editor</ui-resizable-panel></ui-resizable>`,
    keys: {
      layout: {
        initial: [30, 70],
        request: [40, 60],
        rewrite: [50, 50],
        person: press("ui-resizable-handle", "ArrowRight")
      }
    }
  },
  "ui-segmented-control": {
    label: "View",
    html:
      `<ui-segmented-control aria-label="View"><ui-segmented-control-indicator></ui-segmented-control-indicator>${
        items("ui-segmented-control-item", ["list", "grid", "table"])
      }</ui-segmented-control>`,
    keys: {
      value: {
        initial: null,
        request: "list",
        rewrite: "grid",
        person: click("ui-segmented-control-item[value=table]")
      }
    }
  },
  "ui-select": {
    label: "Role",
    html:
      `<ui-select placeholder="Select a role"><ui-select-label>Role</ui-select-label><ui-select-trigger><button><ui-select-value></ui-select-value></button></ui-select-trigger><ui-select-content>${
        items("ui-select-item", ["viewer", "editor", "owner"])
      }</ui-select-content></ui-select>`,
    keys: {
      open: { ...open, person: click("ui-select-trigger button") },
      value: {
        initial: null,
        request: "viewer",
        rewrite: "editor",
        person: async (page) => {
          await page.locator("ui-select-trigger button").click()
          await page.getByRole("option", { name: "owner" }).click()
        }
      }
    }
  },
  "ui-slider": {
    label: "Volume",
    html:
      `<ui-slider><ui-slider-control><ui-slider-track><ui-slider-indicator></ui-slider-indicator><ui-slider-thumb aria-label="Volume"></ui-slider-thumb></ui-slider-track></ui-slider-control></ui-slider>`,
    keys: {
      value: {
        initial: 50,
        request: 60,
        rewrite: 70,
        person: press("ui-slider-thumb input", "ArrowRight")
      }
    }
  },
  "ui-stepper": {
    label: "Setup",
    html: `<ui-stepper aria-label="Setup"><ui-stepper-list>${
      ["account", "workspace", "invite"].map((v) =>
        `<ui-stepper-item value="${v}"><ui-stepper-trigger><button type="button"><ui-stepper-indicator></ui-stepper-indicator></button></ui-stepper-trigger><ui-stepper-title>${v}</ui-stepper-title></ui-stepper-item>`
      ).join("")
    }</ui-stepper-list>${
      ["account", "workspace", "invite"].map((v) =>
        `<ui-stepper-panel value="${v}">${v} settings</ui-stepper-panel>`
      ).join("")
    }<ui-stepper-next><button type="button">Next</button></ui-stepper-next></ui-stepper>`,
    keys: {
      value: {
        initial: "account",
        request: "workspace",
        rewrite: "invite",
        person: click("ui-stepper-next button")
      }
    }
  },
  "ui-switch": {
    label: "Airplane mode",
    html:
      `<label>Airplane mode<ui-switch><ui-switch-thumb></ui-switch-thumb></ui-switch></label>`,
    keys: { checked: { ...open, person: click("ui-switch") } }
  },
  "ui-tabs": {
    label: "Settings",
    html: `<ui-tabs><ui-tabs-list aria-label="Settings">${
      ["account", "password", "billing"].map((v) =>
        `<ui-tabs-tab value="${v}"><button type="button">${v}</button></ui-tabs-tab>`
      ).join("")
    }</ui-tabs-list>${
      ["account", "password", "billing"].map((v) =>
        `<ui-tabs-panel value="${v}">${v} settings</ui-tabs-panel>`
      ).join("")
    }</ui-tabs>`,
    keys: {
      value: {
        initial: "account",
        request: "password",
        rewrite: "billing",
        person: click("ui-tabs-tab[value=billing] button")
      }
    }
  },
  "ui-textarea": {
    label: "Message",
    html:
      `<ui-textarea><textarea aria-label="Message"></textarea></ui-textarea>`,
    keys: {
      value: {
        initial: "",
        request: "hello",
        rewrite: "world",
        person: (page) => page.getByLabel("Message").fill("typed")
      }
    }
  },
  "ui-time-input": {
    label: "Meeting time",
    html:
      `<ui-field><ui-field-label>Meeting time</ui-field-label><ui-time-input></ui-time-input></ui-field>`,
    keys: {
      value: { initial: null, request: "09:30", rewrite: "10:00" }
    }
  },
  "ui-toggle": {
    label: "Star",
    html: `<ui-toggle><button aria-label="Star">★</button></ui-toggle>`,
    keys: { pressed: { ...open, person: click("ui-toggle button") } }
  },
  "ui-toggle-group": {
    label: "Formatting",
    html: `<ui-toggle-group multiple aria-label="Formatting">${
      ["bold", "italic", "underline"].map((v) =>
        `<ui-toggle value="${v}"><button>${v}</button></ui-toggle>`
      ).join("")
    }</ui-toggle-group>`,
    keys: {
      value: {
        initial: [],
        request: ["bold"],
        rewrite: ["italic"],
        person: click("ui-toggle[value=underline] button")
      }
    }
  },
  "ui-token-input": {
    label: "Prompt",
    html:
      `<ui-token-input><ui-token-input-editor aria-label="Prompt"></ui-token-input-editor></ui-token-input>`,
    keys: {
      value: {
        initial: [],
        request: ["hello"],
        rewrite: ["world"],
        person: async (page) => {
          await page.getByRole("textbox", { name: "Prompt" }).click()
          await page.keyboard.type("x")
        }
      }
    }
  },
  "ui-tooltip": {
    label: "Copy link",
    html:
      `<ui-tooltip><ui-tooltip-trigger><button>Copy link</button></ui-tooltip-trigger><ui-tooltip-content>Anyone with the link can view</ui-tooltip-content></ui-tooltip>`,
    keys: {
      open: { ...open, person: (page) => page.getByText("Copy link").hover() }
    }
  },
  "ui-tree": {
    label: "Files",
    html: `<ui-tree aria-label="Files" checkable>${
      ["src", "docs"].map((dir) =>
        `<ui-tree-item value="${dir}"><ui-tree-item-label><ui-tree-item-indicator>›</ui-tree-item-indicator><ui-tree-item-checkbox aria-label="Check ${dir}"></ui-tree-item-checkbox>${dir}</ui-tree-item-label><ui-tree-group><ui-tree-item value="${dir}/index.md"><ui-tree-item-label><ui-tree-item-checkbox aria-label="Check ${dir}/index.md"></ui-tree-item-checkbox>index.md</ui-tree-item-label></ui-tree-item></ui-tree-group></ui-tree-item>`
      ).join("")
    }<ui-tree-item value="readme"><ui-tree-item-label><ui-tree-item-checkbox aria-label="Check readme"></ui-tree-item-checkbox>readme</ui-tree-item-label></ui-tree-item></ui-tree>`,
    keys: {
      value: {
        initial: null,
        request: "src",
        rewrite: "docs",
        person: click("ui-tree-item[value=readme] ui-tree-item-label")
      },
      expanded: {
        initial: [],
        request: ["src"],
        rewrite: ["docs"],
        person: click("ui-tree-item[value=docs] ui-tree-item-indicator")
      },
      checked: {
        initial: [],
        request: ["readme"],
        rewrite: ["docs"],
        person: click("ui-tree-item[value=readme] ui-tree-item-checkbox")
      }
    }
  },
  "ui-trigger-menu": {
    label: "Message",
    html:
      `<ui-trigger-menu><ui-trigger-menu-input><textarea aria-label="Message"></textarea></ui-trigger-menu-input><ui-trigger-menu-content><ui-trigger-menu-list></ui-trigger-menu-list></ui-trigger-menu-content></ui-trigger-menu>`,
    props: { triggers: [{ char: "@", items: ["hollis", "ines"] }] },
    keys: {
      open: {
        ...open,
        fixme: {
          agent:
            "ui-sdk fires no openchange for setOpen(true) until a trigger character is typed"
        },
        person: async (page) => {
          await page.getByRole("textbox", { name: "Message" }).focus()
          await page.keyboard.type("@")
        }
      }
    }
  },
  "ui-waterfall": {
    label: "Requests",
    html: `<ui-waterfall aria-label="Requests"></ui-waterfall>`,
    props: {
      items: [
        {
          value: "document",
          label: "document",
          start: 0,
          duration: 100,
          children: [{
            value: "script",
            label: "app.js",
            start: 20,
            duration: 40
          }]
        },
        {
          value: "styles",
          label: "styles.css",
          start: 10,
          duration: 30,
          children: [{
            value: "font",
            label: "font.woff",
            start: 15,
            duration: 10
          }]
        }
      ]
    },
    keys: {
      value: { initial: null, request: "document", rewrite: "styles" },
      expanded: { initial: [], request: ["document"], rewrite: ["styles"] }
    }
  }
} satisfies Readonly<Record<string, ElementCase>>
