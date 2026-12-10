import { resolve } from "node:path"
import { defineConfig } from "vite"
import { shopServer } from "./shop-server.ts"

export default defineConfig({
  plugins: [shopServer()],
  // Scan every page up front, so the first visit to one doesn't re-optimize
  // dependencies and reload.
  optimizeDeps: { entries: ["*.html"] },
  build: {
    rolldownOptions: {
      input: {
        main: resolve(import.meta.dirname, "index.html"),
        preferences: resolve(import.meta.dirname, "preferences.html"),
        workspace: resolve(import.meta.dirname, "workspace.html"),
        schedule: resolve(import.meta.dirname, "schedule.html"),
        shop: resolve(import.meta.dirname, "shop.html"),
        transferList: resolve(import.meta.dirname, "transfer-list.html"),
        contract: resolve(import.meta.dirname, "contract.html"),
        tokenInput: resolve(import.meta.dirname, "token-input.html"),
        combos: resolve(import.meta.dirname, "combos.html")
      }
    }
  }
})
