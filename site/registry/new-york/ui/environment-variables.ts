import { Icon } from "@/registry/new-york/lib/icon"
import { CheckIcon, CopyIcon } from "@/registry/new-york/lib/icons"
import { EyeIcon, EyeOffIcon } from "@/registry/new-york/lib/more-icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Badge } from "@/registry/new-york/ui/badge"
import { Button } from "@/registry/new-york/ui/button"
import { Switch, SwitchElement } from "@/registry/new-york/ui/switch"
import { Effect, Redacted, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Secret = Schema.Redacted(Schema.String)

export const EnvironmentVariable = Schema.Struct({
  name: Schema.String,
  /** `null` when it isn't set. `Redacted`, so logs and page state leave it out. */
  value: Schema.NullOr(Secret),
  required: Schema.optionalKey(Schema.Boolean)
})

const EnvironmentVariablesMessage = UiSchema.TaggedEnum({
  ToggledValues: { shown: Schema.Boolean },
  ClickedCopy: { name: Schema.String, value: Secret },
  CopiedValue: { name: Schema.String },
  FailedCopy: { name: Schema.String }
})

const CopyValue = Command.make(
  "EnvironmentVariables.CopyValue",
  { args: { name: Schema.String, value: Secret } },
  ({ name, value }) =>
    Effect.tryPromise(() =>
      navigator.clipboard.writeText(Redacted.value(value))
    ).pipe(
      Effect.as(EnvironmentVariablesMessage.CopiedValue({ name })),
      Effect.orElseSucceed(() =>
        EnvironmentVariablesMessage.FailedCopy({ name })
      )
    )
)

/**
 * Variables with their values masked. Until the switch is on, a value isn't
 * in the page at all, and every mask is as long as the next, so it doesn't
 * give the length away. Copying works either way:
 *
 * `EnvironmentVariables(h, { key: "env", props: { variables: [{ name: "PORT", value: Redacted.make("3000") }] } })`
 *
 * Register its elements once: `import "@ui-sdk/web/switch"`.
 */
export const EnvironmentVariables = Html.component({
  name: "EnvironmentVariables",
  props: Schema.Struct({
    variables: Schema.Array(EnvironmentVariable),
    class: Schema.optionalKey(Schema.String)
  }),
  model: Schema.Struct({
    shown: Schema.Boolean,
    /** The last copy: which variable, and whether it reached the clipboard. */
    copy: Schema.NullOr(
      Schema.Struct({ name: Schema.String, done: Schema.Boolean })
    )
  }),
  message: EnvironmentVariablesMessage
}).make({
  init: () => ({ shown: false, copy: null }),
  update: {
    ToggledValues: ($, { shown }) => $.evolve({ shown: () => shown }),
    ClickedCopy: ($, { name, value }) => $.run(CopyValue.make({ name, value })),
    CopiedValue: ($, { name }) =>
      $.evolve({ copy: () => ({ name, done: true }) }),
    FailedCopy: ($, { name }) =>
      $.evolve({ copy: () => ({ name, done: false }) })
  },
  view: (h, { copy, shown }) => {
    const valueOf = (value: Redacted.Redacted<string> | null) => {
      if (value === null) {
        return h.span.class("text-muted-foreground italic").children("Not set")
      }

      return shown
        ? h.span.key("shown").class("text-muted-foreground truncate font-mono")
          .attr("dir", "ltr").children(Redacted.value(value))
        : h.span.key("masked").class(
          "text-muted-foreground truncate tracking-widest"
        ).children(
          h.span.attr("aria-hidden", "true").children("••••••••••••"),
          h.span.class("sr-only").children("Hidden")
        )
    }

    return h.section
      .class(
        cn(
          "bg-card text-card-foreground w-full min-w-0 divide-y overflow-hidden rounded-xl border text-sm wrap-anywhere",
          h.props.class
        )
      )
      .children(
        h.div.class("flex items-center gap-2 px-4 py-3").children(
          h.h3.class("me-auto font-medium").children("Environment variables"),
          Icon(h, shown ? EyeIcon : EyeOffIcon, {
            class: "text-muted-foreground size-4"
          }),
          Switch(h).attr("aria-label", "Show values").pipe(
            SwitchElement.checked(
              shown,
              (next) =>
                EnvironmentVariablesMessage.ToggledValues({ shown: next })
            )
          )
        ),
        h.ul.class("divide-y").children(
          h.props.variables.map(({ name, required, value }) =>
            h.li.key(name).class(
              "flex flex-wrap items-center gap-x-2 gap-y-1 px-4 py-2.5"
            ).children(
              h.code.class("max-w-full truncate font-mono").children(name),
              required === true &&
                Badge(h, {
                  variant: value === null ? "destructive" : "secondary"
                }).children("Required"),
              h.div.class("ms-auto flex min-w-0 items-center gap-2").children(
                valueOf(value),
                Button(h, {
                  variant: "ghost",
                  size: "icon-sm",
                  class: "text-muted-foreground"
                })
                  .attr("aria-label", `Copy the value of ${name}`)
                  .disabled(value === null)
                  .on(
                    "click",
                    () =>
                      value === null
                        ? undefined
                        : EnvironmentVariablesMessage.ClickedCopy({
                          name,
                          value
                        })
                  )
                  .children(
                    Icon(
                      h,
                      copy?.done === true && copy.name === name
                        ? CheckIcon
                        : CopyIcon
                    )
                  )
              )
            )
          )
        ),
        h.p.class("text-muted-foreground px-4 py-2.5 empty:sr-only").attr(
          "role",
          "status"
        ).children(
          copy !== null &&
            (copy.done
              ? `Copied ${copy.name}.`
              : `The browser blocked the clipboard, so ${copy.name} wasn't copied.`)
        )
      )
  }
})
