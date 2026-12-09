// The Shop page's API: /api/products, and a cart kept in the visitor's cookie.
import { Schema } from "effect"
import type { IncomingMessage } from "node:http"
import { setTimeout } from "node:timers/promises"
import type { Plugin } from "vite"
import type { Product } from "./src/shop-api.ts"

const products: ReadonlyArray<typeof Product.Type> = [
  {
    id: "sencha",
    name: "Morning Sencha",
    notes: "Japan, cut grass and sea air",
    pence: 950
  },
  {
    id: "assam",
    name: "Harbour Assam",
    notes: "India, malt and dark honey",
    pence: 780
  },
  // Always sold out.
  {
    id: "oolong",
    name: "Lantern Oolong",
    notes: "Taiwan, orchid and toasted rice",
    pence: 1400
  }
]

const decodeCart = Schema.decodeUnknownSync(
  Schema.fromJsonString(Schema.Array(Schema.String))
)

const decodeOrder = Schema.decodeUnknownSync(
  Schema.fromJsonString(Schema.Struct({ id: Schema.String }))
)

const readCart = (req: IncomingMessage): ReadonlyArray<string> => {
  const cookie = /(?:^|; )cart=([^;]+)/u.exec(req.headers.cookie ?? "")?.[1]

  return cookie === undefined ? [] : decodeCart(decodeURIComponent(cookie))
}

const readBody = async (req: IncomingMessage): Promise<string> => {
  let body = ""

  for await (const chunk of req) {
    body += String(chunk)
  }

  return body
}

export const shopServer = (): Plugin => ({
  name: "shop-server",
  configureServer: (server) => {
    server.middlewares.use("/api", (req, res) => {
      const reply = (status: number, body: string) => {
        res.writeHead(status, { "content-type": "application/json" })
        res.end(body)
      }

      const handle = async () => {
        // Long enough to see the loading states.
        await setTimeout(400)

        const route = `${req.method ?? ""} ${req.url ?? ""}`

        if (route === "GET /products") {
          reply(200, JSON.stringify(products))
        } else if (route === "GET /cart") {
          reply(200, JSON.stringify(readCart(req)))
        } else if (route === "POST /cart") {
          const { id } = decodeOrder(await readBody(req))

          if (id === "oolong" || !products.some((p) => p.id === id)) {
            reply(409, "{}")

            return
          }

          const cart = [...readCart(req), id]

          res.setHeader(
            "set-cookie",
            `cart=${
              encodeURIComponent(JSON.stringify(cart))
            }; Path=/; HttpOnly; SameSite=Lax`
          )

          reply(201, JSON.stringify(cart))
        } else {
          reply(404, "{}")
        }
      }

      handle().catch(() => {
        reply(500, "{}")
      })
    })
  }
})
