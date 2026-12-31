import { SiteFooter, SiteHeader } from "#site/components/SiteHeader"
import { ComponentPage } from "#site/pages/ComponentPage"
import { ComponentsPage } from "#site/pages/ComponentsPage"
import { DocPage } from "#site/pages/DocPage"
import { GalleryItemPage, GalleryPage } from "#site/pages/GalleryPage"
import { HomePage } from "#site/pages/HomePage"
import { AppRoute } from "#site/routes"
import { Schema } from "effect"
import { Head } from "effect/ui"
import { Html, HtmlHead } from "effect/ui/html"

const description =
  "Build your own Effect UI components with your coding agent: typed bindings for ui-sdk and recipes for new widgets, with your Effect Model in charge."

/**
 * The site. Every page is prerendered and every link loads a page, so the
 * route comes in through props and never changes.
 */
export const App = Html.component({
  name: "App",
  props: Schema.Struct({ route: AppRoute }),
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  head: ({ props }) => [
    HtmlHead.lang("en"),
    Head.title(
      props.route._tag === "NotFound"
        ? "Page not found | ui-effect-sdk"
        : "ui-effect-sdk: build your own Effect UI components"
    ),
    Head.titleTemplate((title) => `${title} | ui-effect-sdk`),
    HtmlHead.meta({ name: "description", content: description })
  ],
  view: (h) => {
    const route = h.props.route

    const page = AppRoute.match(route, {
      Home: () => HomePage(h, {}),
      Components: (route) => ComponentsPage(h, { props: { route } }),
      Component: (route) =>
        ComponentPage(h, {
          key: route.params.name,
          props: { route, name: route.params.name }
        }),
      Gallery: (route) => GalleryPage(h, { props: { route } }),
      GalleryItem: (route) =>
        GalleryItemPage(h, {
          key: route.params.name,
          props: { route, name: route.params.name }
        }),
      Doc: (route) =>
        DocPage(h, {
          key: route.params.slug,
          props: { route, slug: route.params.slug }
        }),
      NotFound: () =>
        h.main.class(
          "flex flex-1 flex-col items-center justify-center gap-2 py-24"
        ).children(
          h.h1.class("text-2xl font-semibold").children("404"),
          h.p.class("text-muted-foreground").children(
            "This page could not be found."
          )
        )
    })

    return h.div.class("bg-background relative flex min-h-svh flex-col")
      .children(SiteHeader(h, route), page, SiteFooter(h))
  }
})
