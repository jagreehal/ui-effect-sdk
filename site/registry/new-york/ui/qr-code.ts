import { cn } from "@/registry/new-york/lib/utils"
import { Array as Arr, Effect, Order, Schema } from "effect"
import { Command, Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import { HtmlFiles } from "effect/ui/html"

/** How much of a damaged code can still be read: about 7, 15, 25 and 30 percent. */
export const QrCodeLevel = Schema.Literals(["L", "M", "Q", "H"])

export type QrCodeLevel = typeof QrCodeLevel.Type

// From ISO/IEC 18004: the error correction bytes in each block and the number
// of blocks, for versions 1 to 10.
// Version 10 holds 271 bytes at L and 119 at H.
const tables = {
  L: {
    bits: 1,
    ecc: [7, 10, 15, 20, 26, 18, 20, 24, 30, 18],
    blocks: [1, 1, 1, 1, 1, 2, 2, 2, 2, 4]
  },
  M: {
    bits: 0,
    ecc: [10, 16, 26, 18, 24, 16, 18, 22, 22, 26],
    blocks: [1, 1, 1, 2, 2, 4, 4, 4, 5, 5]
  },
  Q: {
    bits: 3,
    ecc: [13, 22, 18, 26, 18, 24, 18, 22, 20, 24],
    blocks: [1, 1, 2, 2, 4, 4, 6, 6, 8, 8]
  },
  H: {
    bits: 2,
    ecc: [17, 28, 22, 16, 22, 28, 26, 26, 24, 28],
    blocks: [1, 1, 2, 4, 4, 4, 5, 6, 8, 8]
  }
} as const

/** Data and error correction bytes together, once the fixed patterns have taken their squares. */
const bytesIn = (version: number) => {
  const align = version === 1 ? 0 : Math.floor(version / 7) + 2

  const squares = (16 * version + 128) * version + 64 -
    (align === 0 ? 0 : (25 * align - 10) * align - 55) -
    (version < 7 ? 0 : 36)

  return Math.floor(squares / 8)
}

const layout = (version: number, level: QrCodeLevel) => {
  const ecc = tables[level].ecc[version - 1] ?? 0
  const blocks = tables[level].blocks[version - 1] ?? 0
  const data = bytesIn(version) - ecc * blocks

  // 4 bits say it's bytes, then 8 or 16 say how many.
  return { ecc, blocks, data, room: data - (version < 10 ? 2 : 3) }
}

/** How many bytes a code at `level` holds. A letter outside English takes 2 to 4. */
export const qrCodeRoom = (level: QrCodeLevel): number => layout(10, level).room

/** How many bytes `text` takes. */
export const qrCodeBytes = (text: string): number =>
  new TextEncoder().encode(text).length

// Multiplies in the field of 256 the standard's error correction uses.
const times = (a: number, b: number) => {
  let product = 0

  for (let bit = 7; bit >= 0; bit--) {
    product = (product << 1) ^ ((product >>> 7) * 0x1_1d)
    product ^= ((b >>> bit) & 1) * a
  }

  return product
}

/** The Reed-Solomon bytes for one block. */
const correction = (data: ReadonlyArray<number>, count: number) => {
  const divisor: Array<number> = Array.from(
    { length: count },
    (_, at) => at === count - 1 ? 1 : 0
  )

  let root = 1

  for (let at = 0; at < count; at++) {
    for (let term = 0; term < count; term++) {
      divisor[term] = times(divisor[term] ?? 0, root) ^
        (divisor[term + 1] ?? 0)
    }

    root = times(root, 2)
  }

  let rest: Array<number> = Array.from({ length: count }, () => 0)

  for (const byte of data) {
    const factor = byte ^ (rest[0] ?? 0)
    rest = divisor.map((term, at) => (rest[at + 1] ?? 0) ^ times(term, factor))
  }

  return rest
}

/** Every row's first byte, then every row's second, and so on. */
const weave = (rows: ReadonlyArray<ReadonlyArray<number>>, length: number) =>
  Array.from({ length }, (_, at) => rows.flatMap((row) => row[at] ?? []))
    .flat()

/** The text's bytes, padded, split in blocks, corrected and shuffled together. */
const codewords = (
  bytes: Uint8Array,
  version: number,
  level: QrCodeLevel
): ReadonlyArray<number> => {
  const { blocks, data, ecc } = layout(version, level)

  const bits = [
    "0100",
    bytes.length.toString(2).padStart(version < 10 ? 8 : 16, "0"),
    ...Array.from(bytes, (byte) => byte.toString(2).padStart(8, "0")),
    "0000"
  ].join("")

  const filled = (bits.match(/.{1,8}/g) ?? []).map((byte) =>
    Number.parseInt(byte.padEnd(8, "0"), 2)
  )

  // The standard fills the space left with these two bytes in turn.
  const message = Array.from(
    { length: data },
    (_, at) => filled[at] ?? ((at - filled.length) % 2 === 0 ? 0xec : 0x11)
  )

  // The first blocks are one byte shorter when they don't divide evenly.
  const short = Math.floor(data / blocks)
  const shorts = blocks - data % blocks

  const parts = Array.from({ length: blocks }, (_, index) => {
    const start = index * short + Math.max(0, index - shorts)

    return message.slice(start, start + short + (index < shorts ? 0 : 1))
  })

  const checks = parts.map((part) => correction(part, ecc))

  return [...weave(parts, short + 1), ...weave(checks, ecc)]
}

type Square = (x: number, y: number) => boolean

const masks: ReadonlyArray<Square> = [
  (x, y) => (x + y) % 2 === 0,
  (_x, y) => y % 2 === 0,
  (x) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
  (x, y) => (x * y) % 2 + (x * y) % 3 === 0,
  (x, y) => ((x * y) % 2 + (x * y) % 3) % 2 === 0,
  (x, y) => ((x + y) % 2 + (x * y) % 3) % 2 === 0
]

/** `value` followed by the remainder that checks it. */
const checked = (value: number, polynomial: number, length: number) => {
  let rest = value

  for (let at = 0; at < length; at++) {
    rest = (rest << 1) ^ ((rest >>> (length - 1)) * polynomial)
  }

  return (value << length) | rest
}

const lookalike = /(?=10111010000|00001011101)/g

/** How hard a pattern is to scan, by the standard's four rules. Lower is better. */
const penalty = (rows: ReadonlyArray<string>) => {
  const size = rows.length

  const columns = rows.map((_, x) => rows.map((row) => row.charAt(x)).join(""))

  let score = 0

  for (const line of [...rows, ...columns]) {
    for (const [run] of line.matchAll(/0{5,}|1{5,}/g)) {
      score += run.length - 2
    }

    score += 40 * Array.from(line.matchAll(lookalike)).length
  }

  for (let y = 1; y < size; y++) {
    for (let x = 1; x < size; x++) {
      const square = `${rows[y]?.slice(x - 1, x + 1)}${
        rows[y - 1]?.slice(x - 1, x + 1)
      }`

      score += square === "0000" || square === "1111" ? 3 : 0
    }
  }

  const dark = rows.join("").replaceAll("0", "").length

  return score + 10 * Math.floor(Math.abs(dark / size ** 2 - 0.5) * 20)
}

/** Which squares are dark, by `y * size + x`. A square that isn't in it is free. */
type Squares = Map<number, boolean>

/** A marker's rings around a middle, each of one shade: 0 is the middle, 4 the clear edge of a corner. */
const drawMarker = (
  squares: Squares,
  size: number,
  { cx, cy, reach }: {
    readonly cx: number
    readonly cy: number
    readonly reach: number
  }
) => {
  for (let y = cy - reach; y <= cy + reach; y++) {
    for (let x = cx - reach; x <= cx + reach; x++) {
      const ring = Math.max(Math.abs(x - cx), Math.abs(y - cy))

      if (Math.min(x, y) >= 0 && Math.max(x, y) < size) {
        // A corner reaches 4 and is light at 2. The small ones reach 2 and are light at 1.
        squares.set(y * size + x, ring !== reach / 2 && ring !== 4)
      }
    }
  }
}

/** Where the small markers' rows and columns are. */
const markerLines = (version: number) => {
  const last = 4 * version + 10

  if (version === 1) {
    return []
  }

  return version < 7 ? [6, last] : [6, 2 * version + 8, last]
}

/** Everything that's there to find and straighten the code, whatever it says. */
const patterns = (version: number): Squares => {
  const size = 4 * version + 17
  const squares: Squares = new Map()

  for (let at = 0; at < size; at++) {
    squares.set(6 * size + at, at % 2 === 0)
    squares.set(at * size + 6, at % 2 === 0)
  }

  const corners = [[3, 3], [size - 4, 3], [3, size - 4]] as const

  for (const [cx, cy] of corners) {
    drawMarker(squares, size, { cx, cy, reach: 4 })
  }

  const lines = markerLines(version)

  const middles = lines.flatMap((cx) => lines.map((cy) => ({ cx, cy })))
    // The corner markers have these three places.
    .filter(({ cx, cy }) =>
      Math.max(cx, cy) > 6 && !(Math.min(cx, cy) === 6 &&
        Math.max(cx, cy) === size - 7)
    )

  for (const middle of middles) {
    drawMarker(squares, size, { ...middle, reach: 2 })
  }

  const about = checked(version, 0x1f_25, 12)
  // From version 7 the code says its version too.
  const bits = version < 7 ? 0 : 18

  for (let bit = 0; bit < bits; bit++) {
    const dark = (about >>> bit & 1) === 1
    const far = size - 11 + bit % 3
    const near = Math.floor(bit / 3)
    squares.set(near * size + far, dark)
    squares.set(far * size + near, dark)
  }

  return squares
}

// The format's 15 squares around the first corner, stepping over the timing lines.
const formatPlaces = [
  [8, 0],
  [8, 1],
  [8, 2],
  [8, 3],
  [8, 4],
  [8, 5],
  [8, 7],
  [8, 8],
  [7, 8],
  [5, 8],
  [4, 8],
  [3, 8],
  [2, 8],
  [1, 8],
  [0, 8]
] as const

/** The level and mask, written twice: around the first corner, and beside the other two. */
const formatSquares = (
  size: number,
  level: QrCodeLevel,
  mask: number
): Squares => {
  const about = checked(tables[level].bits << 3 | mask, 0x5_37, 10) ^ 0x54_12

  return new Map([
    ...formatPlaces.flatMap(([x, y], bit) => {
      const dark = (about >>> bit & 1) === 1

      const again = bit < 8
        ? 8 * size + size - 1 - bit
        : (size - 15 + bit) * size + 8

      return [[y * size + x, dark], [again, dark]] as const
    }),
    [(size - 8) * size + 8, true] as const
  ])
}

/** The free squares in the order data fills them: pairs of columns from the right, up then down. */
const freeSquares = (size: number, taken: Squares): ReadonlyArray<number> => {
  // The timing line at 6 has no pair, so the last three pairs shift past it.
  const rights = Array.from({ length: (size - 1) / 2 }, (_, pair) => {
    const right = size - 1 - 2 * pair

    return right > 6 ? right : right - 1
  })

  return rights.flatMap((right, pair) =>
    Array.from({ length: size }, (_, step) => {
      const y = pair % 2 === 0 ? size - 1 - step : step

      return [y * size + right, y * size + right - 1]
    }).flat().filter((square) => !taken.has(square))
  )
}

/**
 * The code's rows, top to bottom, as strings of `1` for a dark square and `0`
 * for a light one. `undefined` when `text` is longer than `qrCodeRoom(level)`.
 */
export const qrCodeRows = (
  text: string,
  level: QrCodeLevel
): ReadonlyArray<string> | undefined => {
  const bytes = new TextEncoder().encode(text)

  const version = Array.from({ length: 10 }, (_, at) => at + 1).find((
    version
  ) => layout(version, level).room >= bytes.length)

  if (version === undefined) {
    return undefined
  }

  const size = 4 * version + 17
  const found = patterns(version)

  const data = codewords(bytes, version, level).map((byte) =>
    byte.toString(2).padStart(8, "0")
  ).join("")

  const free = freeSquares(
    size,
    new Map([...found, ...formatSquares(size, level, 0)])
  )

  const candidates = masks.map((mask, index) => {
    const squares = new Map([...found, ...formatSquares(size, level, index)])

    for (const [at, square] of free.entries()) {
      const flip = mask(square % size, Math.floor(square / size))
      squares.set(square, (data.charAt(at) === "1") !== flip)
    }

    return Array.from(
      { length: size },
      (_, y) =>
        Array.from(
          { length: size },
          (_, x) => squares.get(y * size + x) === true ? "1" : "0"
        ).join("")
    )
  })

  return Arr.sortWith(candidates, penalty, Order.Number)[0]
}

const QUIET = 4

/** The dark squares as one SVG path, inside the clear margin the standard asks for. */
const pathOf = (rows: ReadonlyArray<string>) =>
  rows.flatMap((row, y) =>
    Array.from(
      row.matchAll(/1+/g),
      ({ 0: run, index }) =>
        `M${index + QUIET} ${y + QUIET}h${run.length}v1h-${run.length}z`
    )
  ).join("")

interface QrCodeOptions {
  readonly value: string
  readonly level?: QrCodeLevel | undefined
}

/**
 * Text or a link as a QR code. It stays black on white in both themes, which
 * is what scanners expect. Say in `aria-label` where it leads:
 *
 * `QrCode(h, { value: "https://example.com" }).attr("aria-label", "Link to example.com")`
 *
 * Past `qrCodeRoom(level)` bytes there's no code to draw, so it's empty: cap
 * the text in your `update`.
 */
export const QrCode = <Msg>(
  h: Html.H<Msg>,
  options: QrCodeOptions & { readonly class?: string | undefined }
) => {
  const rows = qrCodeRows(options.value, options.level ?? "M") ?? []
  const box = rows.length + 2 * QUIET

  return h.svg
    .attrs({
      role: "img",
      viewBox: `0 0 ${box} ${box}`,
      "shape-rendering": "crispEdges"
    })
    .class(cn("size-40 rounded-lg bg-white text-black", options.class))
    .children(h.path.attrs({ d: pathOf(rows), fill: "currentColor" }))
}

/**
 * A logo in the middle, on a white patch. It hides squares, so use level `H`.
 * It goes beside the `QrCode`, in a `relative` box.
 */
export const QrCodeOverlay = <Msg>(
  h: Html.H<Msg>,
  options: { readonly class?: string | undefined } = {}
) =>
  h.div.class(
    cn(
      "absolute top-1/2 left-1/2 grid size-[18%] -translate-1/2 place-items-center rounded-md bg-white p-[3%] text-black [&_svg]:size-full",
      options.class
    )
  )

/** Saves the code as a file, without its overlay: `$.run(DownloadQrCode.make({ value: model.link, level: "M", type: "png" }))`. */
export const DownloadQrCode = Command.make(
  "DownloadQrCode",
  {
    args: {
      value: Schema.String,
      level: QrCodeLevel,
      type: Schema.Literals(["png", "svg"])
    }
  },
  Effect.fnUntraced(function*({ level, type, value }) {
    const rows = qrCodeRows(value, level)

    if (rows === undefined) {
      return Component.noop
    }

    const box = rows.length + 2 * QUIET
    const path = pathOf(rows)

    if (type === "svg") {
      yield* HtmlFiles.download(
        new File(
          [
            `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${box} ${box}" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${box}v${box}H0z"/><path d="${path}"/></svg>`
          ],
          "qr-code.svg",
          { type: "image/svg+xml" }
        )
      )

      return Component.noop
    }

    // Whole pixels to a square, so its edges stay sharp.
    const scale = Math.ceil(1024 / box)
    const canvas = document.createElement("canvas")
    canvas.width = box * scale
    canvas.height = box * scale

    const context = canvas.getContext("2d")

    if (context === null) {
      return Component.noop
    }

    context.scale(scale, scale)
    context.fillStyle = "#fff"
    context.fillRect(0, 0, box, box)
    context.fillStyle = "#000"
    // oxlint-disable-next-line unicorn/no-array-fill-with-reference-type -- a canvas, not an array
    context.fill(new Path2D(path))

    const blob = yield* Effect.callback<Blob | null>((resume) =>
      canvas.toBlob((blob) => resume(Effect.succeed(blob)))
    )

    if (blob !== null) {
      yield* HtmlFiles.download(
        new File([blob], "qr-code.png", { type: "image/png" })
      )
    }

    return Component.noop
  })
)
