# Upgrade report

<!-- Written by `pnpm generate` (scripts/report.ts). Do not edit. -->

@ui-sdk/web@0.1.0-beta.24, compared with the last `pnpm generate` (@ui-sdk/web@0.1.0-beta.24).

## Changes

None.

## Decoded keys

These keys have a manifest type the generator has no Schema for, so their combinator takes one from the caller. Each must be listed with its type in `scripts/decoded-keys.json`, or `pnpm generate` fails.

| Key                     | Manifest type         | Acknowledged |
| ----------------------- | --------------------- | ------------ |
| `ui-calendar.month`     | `ISOMonth`            | yes          |
| `ui-calendar.value`     | `CalendarValue`       | yes          |
| `ui-combobox.value`     | `unknown`             | yes          |
| `ui-date-picker.month`  | `ISOMonth`            | yes          |
| `ui-date-picker.value`  | `DatePickerValue`     | yes          |
| `ui-drawer.snapPoint`   | `SnapPoint`           | yes          |
| `ui-file-input.value`   | `File[]`              | yes          |
| `ui-image-cropper.crop` | `Required<ImageCrop>` | yes          |
| `ui-listbox.value`      | `unknown`             | yes          |
| `ui-select.value`       | `unknown`             | yes          |
| `ui-token-input.value`  | `TokenInputValue`     | yes          |

## Exceptions

Keys with a change event that the bindings don't bind as a plain key: ui-sdk keeps them (`leftToUiSdk` in scripts/manifest.ts), or they're a text field's value, bound through `.text` (`textFields`).

- `ui-combobox.query`: kept by ui-sdk
- `ui-command.query`: kept by ui-sdk
- `ui-command.value`: kept by ui-sdk
- `ui-input.value`: text field
- `ui-password-input.value`: text field
- `ui-select.query`: kept by ui-sdk
- `ui-textarea.value`: text field
