import { Schema } from "effect"
import { Route } from "effect/ui"

export const AppRoute = Route.union({
  Home: Route.make("/"),
  Components: Route.make("/docs/components"),
  Component: Route.make("/docs/components/:name", {
    params: { name: Schema.String }
  }),
  Doc: Route.make("/docs/:slug", { params: { slug: Schema.String } }),
  NotFound: Route.make("/*")
})

export type AppRoute = typeof AppRoute.Type

export const docHref = (slug: string): string =>
  AppRoute.print(AppRoute.Doc({ params: { slug } }))

export const componentHref = (name: string): string =>
  AppRoute.print(AppRoute.Component({ params: { name } }))

export const componentsHref = AppRoute.print(AppRoute.Components())
