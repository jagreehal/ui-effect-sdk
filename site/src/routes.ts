import { Schema } from "effect"
import { Route } from "effect/ui"

export const AppRoute = Route.union({
  Home: Route.make("/"),
  Components: Route.make("/docs/components"),
  Component: Route.make("/docs/components/:name", {
    params: { name: Schema.String }
  }),
  Gallery: Route.make("/docs/gallery"),
  GalleryItem: Route.make("/docs/gallery/:name", {
    params: { name: Schema.String }
  }),
  Doc: Route.make("/docs/:slug", { params: { slug: Schema.String } }),
  NotFound: Route.make("/*")
})

// The site's base path, such as "/ui-effect-sdk/" on GitHub Pages.
AppRoute.setBase(import.meta.env.BASE_URL)

export type AppRoute = typeof AppRoute.Type

export const homeHref = AppRoute.print(AppRoute.Home())

/** A file the site serves from public/ or writes beside its pages. */
export const fileHref = (name: string): string =>
  `${import.meta.env.BASE_URL}${name}`

export const docHref = (slug: string): string =>
  AppRoute.print(AppRoute.Doc({ params: { slug } }))

export const componentHref = (name: string): string =>
  AppRoute.print(AppRoute.Component({ params: { name } }))

export const galleryItemHref = (name: string): string =>
  AppRoute.print(AppRoute.GalleryItem({ params: { name } }))

export const galleryHref = AppRoute.print(AppRoute.Gallery())

export const componentsHref = AppRoute.print(AppRoute.Components())
