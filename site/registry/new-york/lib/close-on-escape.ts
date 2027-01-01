import { isComposing } from "@ui-sdk/core"

/**
 * Closes on an Escape nothing else takes. With the focus on its button or
 * field, an open popup hears the key on the document, so the window decides.
 */
export const closeOnEscape = (event: KeyboardEvent, close: () => void) => {
  if (event.key !== "Escape" || isComposing(event)) {
    return
  }

  const take = (heard: Event) => {
    if (heard === event && !event.defaultPrevented) {
      event.preventDefault()
      close()
    }
  }

  if (
    event.target instanceof Element &&
    event.target.matches(
      ":is([role=combobox], [aria-haspopup])[aria-expanded=true]"
    )
  ) {
    window.addEventListener("keydown", take, { once: true })
  } else {
    take(event)
  }
}
