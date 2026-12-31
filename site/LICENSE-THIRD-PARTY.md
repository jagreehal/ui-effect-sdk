# Third-party notices

The docs site reuses code from two projects. This file is the notice for the
site's own files. A registry component that needs a notice carries its own
copyright line, because it's copied into other projects without this file.

## shadcn-effect

The site's chrome (layout, sidebar, table of contents, header, theme toggle,
search menu, code blocks, command blocks, Markdown rendering, component
preview, theme tokens, the `cn` and `Icon` helpers and the Lucide icon data)
is adapted from [shadcn-effect](https://www.shadcn-effect.com). So are the
registry's build script and layout (`registry/`, `scripts/build-registry.ts`);
`registry/new-york/lib/` holds copies of its helpers. The registry's
components take their classes from shadcn/ui (MIT).

```text
MIT License

Copyright (c) 2026 Shadcn Labs

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

The icon data in `src/lib/icons.ts` and
`registry/new-york/lib/more-icons.ts` comes from [Lucide](https://lucide.dev)
(ISC License, Copyright (c) for portions of Lucide are held by Cole Bemis
2013-2022 as part of Feather (MIT). All other copyright (c) for Lucide are
held by Lucide Contributors 2022).

## ui-sdk

`src/ui-sdk/base.css` and `src/ui-sdk/components/*.css` are copied from
ui-sdk's examples (`examples/styles/base.css` and
`examples/components/<name>/<name>.css`) in
[vercel-labs/ui](https://github.com/vercel-labs/ui), unchanged.
`src/ui-sdk/tokens.css` adapts `examples/styles/tokens.css` to the site's
theme variables. The demos follow the markup of ui-sdk's web examples.

Copyright 2026 Vercel, Inc. Licensed under the Apache License, Version 2.0. You may obtain a copy of the
License at http://www.apache.org/licenses/LICENSE-2.0. Unless required by
applicable law or agreed to in writing, software distributed under the
License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS
OF ANY KIND, either express or implied. See the License for the specific
language governing permissions and limitations under the License.
