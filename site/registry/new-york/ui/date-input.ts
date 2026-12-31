import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"
import { DateInput } from "ui-effect-sdk/date-input"

/** `DateInput.value` binds it to the Model. Register its elements once: `import "@ui-sdk/web/date-input"`. */
export { DateInput }

/**
 * A date in parts, in the order `locale` writes them. ui-sdk draws the parts,
 * so these classes reach them from the field:
 *
 * `DateInputField(h).attrs({ "aria-label": "Start date", locale: "en-US" }).pipe(DateInput.value(model.start, (start) => Message.ChangedStart({ start })))`
 */
export const DateInputField = <Msg>(
  h: Html.H<Msg>,
  options: { readonly class?: string | undefined } = {}
) =>
  DateInput(h).class(
    cn(
      "border-input dark:bg-input/30 has-focus:border-ring has-focus:ring-ring/50 data-invalid:border-destructive data-invalid:ring-destructive/20 dark:data-invalid:ring-destructive/40 inline-flex h-8 w-fit min-w-40 items-center rounded-lg border px-2 text-base tabular-nums transition-colors has-focus:ring-3 data-disabled:opacity-50 data-invalid:ring-3 motion-reduce:transition-none md:text-sm",
      "[&_[data-type=literal]]:text-muted-foreground [&_[data-type=literal]]:px-px [&_[data-type=literal]]:whitespace-pre",
      "[&_input]:placeholder:text-muted-foreground [&_input]:focus:bg-primary [&_input]:focus:text-primary-foreground [&_input]:focus:placeholder:text-primary-foreground [&_input]:h-6 [&_input]:w-[calc(2ch+0.375rem)] [&_input]:rounded-md [&_input]:border-0 [&_input]:bg-transparent [&_input]:p-0 [&_input]:text-center [&_input]:caret-transparent [&_input]:outline-none [&_input]:selection:bg-transparent [&_input]:focus:selection:text-primary-foreground",
      "[&_input[data-type=year]]:w-[calc(4ch+0.375rem)] [&_input[data-type=dayPeriod]]:w-[calc(3ch+0.375rem)]",
      options.class
    )
  )
