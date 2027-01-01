import { App } from "#site/App"
import { gallery } from "#site/demos/registry"
import { components, guides } from "#site/docs/content"
import {
  AppRoute,
  componentHref,
  componentsHref,
  docHref,
  galleryHref,
  galleryItemHref
} from "#site/routes"
import { Effect, Option } from "effect"
import type { HttpServerRequest } from "effect/http"
import { HttpRouter, HttpServerResponse } from "effect/http"
import { HtmlServer } from "effect/ui/html"
import { document } from "virtual:effect/ui/document"

// Every page, rendered per request in dev and prerendered in a build. The
// budget covers Shiki's first start, which highlights the page's code.
const pages = HttpRouter.add(
  "GET",
  "/*",
  (request: HttpServerRequest.HttpServerRequest) => {
    const url = new URL(request.originalUrl, "http://localhost")

    const route = Option.getOrElse(
      AppRoute.parse(url.pathname),
      () => AppRoute.NotFound({ params: { "*": "" } })
    )

    return HtmlServer.renderToHtml(App, { route }, { budget: "20 seconds" })
      .pipe(
        Effect.map((page) =>
          HttpServerResponse.text(document(page), {
            status: route._tag === "NotFound" ? 404 : 200,
            contentType: "text/html; charset=utf-8"
          })
        )
      )
  }
)

export default pages

// Prerender paths are app-relative, so the base comes off the printed hrefs.
const appPath = (href: string) =>
  href.slice(import.meta.env.BASE_URL.length - 1)

export const prerender = [
  "/",
  appPath(componentsHref),
  ...guides.map((guide) => appPath(docHref(guide.slug))),
  ...components.map((doc) => appPath(componentHref(doc.slug))),
  appPath(galleryHref),
  ...gallery.flatMap(([, list]) =>
    list.map((item) => appPath(galleryItemHref(item.name)))
  ),
  "/404"
]
