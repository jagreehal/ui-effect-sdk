import { Icon } from "@/registry/new-york/lib/icon"
import { EyeIcon, EyeOffIcon } from "@/registry/new-york/lib/more-icons"
import { cn } from "@/registry/new-york/lib/utils"
import { inputClass } from "@/registry/new-york/ui/input"
import type { Html } from "effect/ui/html"
import {
  PasswordInput,
  PasswordInputToggle as PasswordInputToggleElement
} from "ui-effect-sdk/password-input"

/**
 * The Model owns the text and whether it shows:
 * `PasswordInput.text(h, { input: PasswordInputControl(h), value: model.password, onChange: (password) => Message.TypedPassword({ password }), children: [PasswordInputToggle(h)] }).class(passwordInputClass).pipe(PasswordInput.visible(model.visible, (visible) => Message.ToggledPassword({ visible })))`.
 * Register its elements once: `import "@ui-sdk/web/password-input"`.
 */
export { PasswordInput }

/** For the root, so the toggle sits inside the field. */
export const passwordInputClass = "relative block w-full"

/** The styled native `<input>`. Give it `autocomplete`: `new-password` or `current-password`. */
export const PasswordInputControl = <Msg>(
  h: Html.H<Msg>,
  options: { readonly class?: string | undefined } = {}
) => h.input.class(cn(inputClass, "pe-9", options.class))

/** The eye. Its name stays the same, and `aria-pressed` says whether the password shows. */
export const PasswordInputToggle = <Msg>(h: Html.H<Msg>) =>
  PasswordInputToggleElement(h)(
    h.button
      .class(
        "group/eye text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 absolute inset-y-0 end-0 grid w-8 place-items-center rounded-lg outline-none focus-visible:ring-3 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4"
      )
      .attrs({ type: "button", "aria-label": "Show password" })
      .children(
        Icon(h, EyeIcon, { class: "hidden group-data-visible/eye:block" }),
        Icon(h, EyeOffIcon, { class: "group-data-visible/eye:hidden" })
      )
  )
