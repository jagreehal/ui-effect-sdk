import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"

const headings =
  "[&_:is(h1,h2,h3,h4)]:scroll-m-20 [&_:is(h1,h2,h3,h4)]:tracking-tight [&_:is(h1,h2,h3,h4)]:text-balance [&_h1]:text-4xl [&_h1]:font-extrabold [&_h2]:mt-10 [&_h2]:border-b [&_h2]:pb-2 [&_h2]:text-3xl [&_h2]:font-semibold [&_h3]:mt-8 [&_h3]:text-2xl [&_h3]:font-semibold [&_h4]:mt-6 [&_h4]:text-xl [&_h4]:font-semibold"

const text =
  "leading-7 wrap-break-word [&_p]:mt-6 [&_:is(h1,h2,h3,h4)+p]:mt-4 [&_:is(blockquote,li)>p:first-child]:mt-0 [&_blockquote]:mt-6 [&_blockquote]:border-s-2 [&_blockquote]:ps-6 [&_blockquote]:italic [&_hr]:my-8 [&_small]:text-sm [&_:is(img,video)]:my-6 [&_:is(img,video)]:max-w-full [&_:is(img,video)]:rounded-lg"

const lists =
  "[&_:is(ul,ol)]:my-6 [&_:is(ul,ol)]:ms-6 [&_li]:mt-2 [&_li>:is(ul,ol)]:my-2 [&_ol]:list-decimal [&_ul]:list-disc"

const inline =
  "[&_a]:font-medium [&_a]:underline [&_a]:underline-offset-4 [&_:not(pre)>code]:bg-muted [&_:not(pre)>code]:rounded [&_:not(pre)>code]:px-[0.3rem] [&_:not(pre)>code]:py-[0.2rem] [&_code]:font-mono [&_code]:text-sm [&_:not(pre)>code]:font-semibold [&_pre]:bg-muted [&_pre]:my-6 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:p-4"

const tables =
  "[&_table]:my-6 [&_table]:block [&_table]:w-fit [&_table]:max-w-full [&_table]:overflow-x-auto [&_:is(th,td)]:border [&_:is(th,td)]:px-4 [&_:is(th,td)]:py-2 [&_:is(th,td)]:text-start [&_th]:font-semibold [&_tbody_tr:nth-child(even)]:bg-muted"

/**
 * Styles the elements inside it by tag, such as what a Markdown renderer
 * returns: `Prose(h).children(...)`. It is an `<article>`.
 */
export const Prose = <Msg>(
  h: Html.H<Msg>,
  options: { readonly class?: string | undefined } = {}
) =>
  h.article.class(
    cn(
      "min-w-0 [&>:first-child]:mt-0 [&>:last-child]:mb-0",
      headings,
      text,
      lists,
      inline,
      tables,
      options.class
    )
  )
